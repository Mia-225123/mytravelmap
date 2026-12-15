#!/usr/bin/env python3
"""My Travel Map production server.

A small, dependency-free account and persistence server built on Python's
standard library. Each account has an isolated travel-state document stored in
SQLite, protected by an HttpOnly session cookie.
"""

from __future__ import annotations

import base64
import csv
import gzip
import hashlib
import hmac
import json
import mimetypes
import os
import re
from functools import lru_cache
from urllib.request import Request, urlopen
import secrets
import sqlite3
import sys
import time
import zipfile
from datetime import datetime, timedelta, timezone
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, unquote, urlparse

@lru_cache(maxsize=128)
def daily_forecast(lat, lng, hour):
    # Cache by city and hour. Open-Meteo returns dates in the destination time zone.
    url = (f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lng}"
           "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=14")
    with urlopen(url, timeout=8) as response:
        return json.load(response)["daily"]


@lru_cache(maxsize=384)
def street_tile(z, x, y):
    request = Request(f"https://tile.openstreetmap.org/{z}/{x}/{y}.png",
                      headers={"User-Agent": "MyTravelMapDesktop/1.0 (local itinerary viewer)"})
    with urlopen(request, timeout=8) as response:
        data = response.read()
        if not data.startswith(b"\x89PNG"):
            raise ValueError("Invalid map tile")
        return data


BASE_DIR = Path(__file__).resolve().parent
# Derived from the bundled GeoNames archive, with simplified Chinese variants.
with gzip.open(BASE_DIR / "assets/city-index.json.gz", "rt", encoding="utf8") as source:
    CITY_INDEX = json.load(source)
CAPITAL_IDS = set(CITY_INDEX["capitals"])
PROVINCES = dict(zip(
    "01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 18 19 20 21 22 23 24 25 26 28 29 30 31 32 33".split(),
    "安徽 浙江 江西 江苏 吉林 青海 福建 黑龙江 河南 河北 湖南 湖北 新疆 西藏 甘肃 广西 贵州 辽宁 内蒙古 宁夏 北京 上海 山西 山东 陕西 天津 云南 广东 海南 四川 重庆".split()
))


DB_PATH = Path(os.environ.get("MTM_DB_PATH", BASE_DIR / "data" / "my_travel_map.db"))
HOST = os.environ.get("MTM_HOST", "127.0.0.1")
PORT = int(os.environ.get("MTM_PORT", "4173"))
SECURE_COOKIE = os.environ.get("MTM_SECURE_COOKIE", "0") == "1"
SESSION_DAYS = 30
MAX_BODY_BYTES = 50 * 1024 * 1024
ACCOUNT_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{2,23}$")

EMPTY_STATE = {
    "version": 4,
    "activeProjectId": None,
    "activeDayId": None,
    "activeTab": "itinerary",
    "photoFilter": "all",
    "mapProvider": "yandex",
    "mapStyle": "street",
    "selectedMapItemId": None,
    "travelMode": False,
    "mapAddingMarker": False,
    "mapViews": {},
    "projects": [],
}


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def iso_now() -> str:
    return utc_now().replace(microsecond=0).isoformat()


def connect_db() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=15)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA journal_mode = WAL")
    return connection


def init_db() -> None:
    with connect_db() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_id TEXT NOT NULL UNIQUE COLLATE NOCASE,
                display_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                created_at TEXT NOT NULL,
                last_login_at TEXT
            );

            CREATE TABLE IF NOT EXISTS user_states (
                user_id INTEGER PRIMARY KEY,
                data TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
            CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);

            CREATE TABLE IF NOT EXISTS global_cities (
                geoname_id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                ascii_name TEXT NOT NULL,
                alternatenames TEXT NOT NULL,
                name_key TEXT NOT NULL,
                ascii_key TEXT NOT NULL,
                search_text TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                country_code TEXT NOT NULL,
                population INTEGER NOT NULL DEFAULT 0,
                timezone TEXT NOT NULL DEFAULT ''
            );
            CREATE INDEX IF NOT EXISTS idx_global_cities_name ON global_cities(name_key);
            CREATE INDEX IF NOT EXISTS idx_global_cities_ascii ON global_cities(ascii_key);
            CREATE INDEX IF NOT EXISTS idx_global_cities_population ON global_cities(population DESC);
            """
        )
        import_global_cities(db)


def import_global_cities(db: sqlite3.Connection) -> None:
    count = db.execute("SELECT COUNT(*) FROM global_cities").fetchone()[0]
    if count >= 100000:
        return
    archive = BASE_DIR / "assets" / "cities500.zip"
    if not archive.exists():
        return
    print(f"Importing global cities from {archive}...")
    db.execute("DELETE FROM global_cities")
    batch = []
    cjk_pattern = re.compile(r"[\u4e00-\u9fff]")
    with zipfile.ZipFile(archive) as package:
        with package.open("cities500.txt") as source:
            reader = csv.reader((line.decode("utf-8") for line in source), delimiter="\t")
            for row in reader:
                if len(row) < 18:
                    continue
                try:
                    alternates = row[3] or ""
                    population = int(row[14] or 0)
                    batch.append((
                        int(row[0]), row[1], row[2], alternates,
                        row[1].casefold(), row[2].casefold(),
                        " ".join([row[1], row[2], alternates]).casefold(),
                        float(row[4]), float(row[5]), row[8], population, row[17] or ""
                    ))
                except (ValueError, IndexError):
                    continue
                if len(batch) >= 2500:
                    db.executemany(
                        "INSERT OR REPLACE INTO global_cities(geoname_id,name,ascii_name,alternatenames,name_key,ascii_key,search_text,latitude,longitude,country_code,population,timezone) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
                        batch,
                    )
                    batch.clear()
    if batch:
        db.executemany(
            "INSERT OR REPLACE INTO global_cities(geoname_id,name,ascii_name,alternatenames,name_key,ascii_key,search_text,latitude,longitude,country_code,population,timezone) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            batch,
        )
    print(f"Imported {db.execute('SELECT COUNT(*) FROM global_cities').fetchone()[0]} global cities")


def password_digest(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=2**14,
        r=8,
        p=1,
        dklen=32,
    )


def create_password_record(password: str) -> tuple[str, str]:
    salt = secrets.token_bytes(16)
    digest = password_digest(password, salt)
    return base64.b64encode(digest).decode("ascii"), base64.b64encode(salt).decode("ascii")


def verify_password(password: str, encoded_hash: str, encoded_salt: str) -> bool:
    try:
        expected = base64.b64decode(encoded_hash)
        salt = base64.b64decode(encoded_salt)
        actual = password_digest(password, salt)
        return hmac.compare_digest(expected, actual)
    except (ValueError, TypeError):
        return False


def public_user(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "accountId": row["account_id"],
        "displayName": row["display_name"],
        "createdAt": row["created_at"],
    }


class TravelMapHandler(SimpleHTTPRequestHandler):
    server_version = "MyTravelMap/4.0"
    protocol_version = "HTTP/1.1"

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stderr.write("[%s] %s\n" % (self.log_date_time_string(), fmt % args))

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; img-src 'self' data: https://*.tile.openstreetmap.org "
            "https://*.basemaps.cartocdn.com https://server.arcgisonline.com "
            "https://*.tile.opentopomap.org https://*.is.autonavi.com; "
            "style-src 'self' 'unsafe-inline'; script-src 'self'; "
            "connect-src 'self' https://overpass-api.de https://overpass.kumi.systems "
            "https://routing.openstreetmap.de https://open.er-api.com https://api.transitous.org https://photon.komoot.io; "
            "font-src 'self' data:; frame-src https:; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
        )
        if not self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def list_directory(self, path: str):  # type: ignore[override]
        self.send_error(HTTPStatus.NOT_FOUND, "Not found")
        return None

    def _json_body(self) -> dict[str, Any]:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError as exc:
            raise ValueError("Invalid content length") from exc
        if length <= 0:
            raise ValueError("Request body is required")
        if length > MAX_BODY_BYTES:
            raise ValueError("Request body is too large")
        raw = self.rfile.read(length)
        try:
            payload = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise ValueError("Invalid JSON") from exc
        if not isinstance(payload, dict):
            raise ValueError("JSON object required")
        return payload

    def _discard_body(self) -> None:
        """Consume request bytes so HTTP/1.1 keep-alive cannot reuse the body as a request."""
        try:
            length = int(self.headers.get("Content-Length", "0") or 0)
        except ValueError:
            return
        if 0 < length <= MAX_BODY_BYTES:
            self.rfile.read(length)

    def _send_json(self, status: int, payload: dict[str, Any], cookie: str | None = None) -> None:
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(body)

    def _session_token(self) -> str | None:
        raw_cookie = self.headers.get("Cookie")
        if not raw_cookie:
            return None
        cookie = SimpleCookie()
        try:
            cookie.load(raw_cookie)
        except Exception:
            return None
        morsel = cookie.get("mtm_session")
        return morsel.value if morsel else None

    def _current_user(self) -> sqlite3.Row | None:
        token = self._session_token()
        if not token:
            return None
        with connect_db() as db:
            row = db.execute(
                """
                SELECT users.* FROM sessions
                JOIN users ON users.id = sessions.user_id
                WHERE sessions.token = ? AND sessions.expires_at > ?
                """,
                (token, iso_now()),
            ).fetchone()
            return row

    def _require_user(self) -> sqlite3.Row | None:
        user = self._current_user()
        if not user:
            self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "请先登录账号"})
            return None
        return user

    def _new_session_cookie(self, user_id: int) -> str:
        token = secrets.token_urlsafe(40)
        now = utc_now()
        expires = now + timedelta(days=SESSION_DAYS)
        with connect_db() as db:
            db.execute(
                "INSERT INTO sessions(token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
                (token, user_id, iso_now(), expires.replace(microsecond=0).isoformat()),
            )
            db.execute("DELETE FROM sessions WHERE expires_at <= ?", (iso_now(),))
        secure = "; Secure" if SECURE_COOKIE else ""
        return (
            f"mtm_session={token}; Path=/; HttpOnly; SameSite=Lax; "
            f"Max-Age={SESSION_DAYS * 24 * 60 * 60}{secure}"
        )

    def _clear_cookie(self) -> str:
        secure = "; Secure" if SECURE_COOKIE else ""
        return f"mtm_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0{secure}"

    def _load_state(self, user_id: int) -> dict[str, Any]:
        with connect_db() as db:
            row = db.execute("SELECT data FROM user_states WHERE user_id = ?", (user_id,)).fetchone()
            if not row:
                state = dict(EMPTY_STATE)
                db.execute(
                    "INSERT INTO user_states(user_id, data, updated_at) VALUES (?, ?, ?)",
                    (user_id, json.dumps(state, ensure_ascii=False), iso_now()),
                )
                return state
            try:
                state = json.loads(row["data"])
            except json.JSONDecodeError:
                state = dict(EMPTY_STATE)
            if not isinstance(state, dict) or not isinstance(state.get("projects"), list):
                state = dict(EMPTY_STATE)
            return state

    def _search_cities(self, query: str, limit: int = 12, country: str = "") -> list[dict[str, Any]]:
        value = query.strip().casefold()
        if not value:
            return []
        aliases = {
            "华盛顿": "washington", "华盛顿特区": "washington", "索非亚": "sofia",
            "索菲亚": "sofia", "维也纳": "vienna", "維也納": "vienna", "wien": "vienna",
            "纽约": "new york city", "纽约市": "new york city", "纽约城": "new york city",
            "温哥华": "vancouver", "福冈": "fukuoka", "福冈市": "fukuoka",
            "里约": "rio de janeiro", "圣托里尼": "fira", "圣托里尼岛": "fira",
            "马累": "male", "冲绳": "naha", "夏威夷岛": "hilo",
            "济州岛": "jeju city", "濟州島": "jeju city", "济州": "jeju city",
            "济州市": "jeju city", "jeju island": "jeju city", "제주도": "jeju city",
            "普吉岛": "phuket", "巴厘岛": "denpasar", "冲绳岛": "naha",
            "苏梅岛": "ko samui", "夏威夷檀香山": "honolulu",
            "摩尔曼斯克": "murmansk", "佛罗伦萨": "florence", "那不勒斯": "naples",
            "新西伯利亚": "novosibirsk", "釜山": "busan", "清迈": "chiang mai",
        }
        original = value
        if len(value) > 2 and value.endswith("市") and value not in ("新北市", "胡志明市"):
            value = value[:-1]
        value = aliases.get(original, aliases.get(value, value))
        ids = set(CITY_INDEX["aliases"].get(value, []))
        ids.update(CITY_INDEX["aliases"].get(value + "市", []))
        fields = "geoname_id, name, ascii_name, alternatenames, latitude, longitude, country_code, population, timezone"
        with connect_db() as db:
            exact = db.execute(
                f"SELECT {fields} FROM global_cities WHERE name_key = ? OR ascii_key = ?",
                (value, value),
            ).fetchall()
            if ids:
                params = ",".join("?" for _ in ids)
                exact.extend(db.execute(f"SELECT {fields} FROM global_cities WHERE geoname_id IN ({params})", tuple(ids)))
            matches = {r["geoname_id"]: r for r in exact if not country or r["country_code"] == country}
            if matches:
                rows = sorted(matches.values(), key=lambda r: (
                    r["geoname_id"] not in CAPITAL_IDS, -r["population"], r["geoname_id"]
                ))[:limit]
            else:
                def rank(name, ascii_name, alternate_names):
                    names = (alternate_names or "").casefold().split(",")
                    if value in names or value + "市" in names:
                        return 1
                    if any(part.startswith(value) for part in [name, ascii_name, *names]):
                        return 2
                    return 3

                db.create_function("city_rank", 3, rank)
                rows = db.execute(
                    f"""SELECT {fields}, city_rank(name_key, ascii_key, alternatenames) AS relevance
                        FROM global_cities WHERE instr(search_text, ?) AND (? = '' OR country_code = ?)
                        ORDER BY relevance, population DESC LIMIT ?""",
                    (value, country, country, limit),
                ).fetchall()
        if not country and rows and (matches or rows[0]["relevance"] <= 1):
            rows = rows[:1]
        results = []
        for row in rows:
            alternates = [item.strip() for item in (row["alternatenames"] or "").split(",") if item.strip()]
            chinese = next((item for item in alternates if re.search(r"[\u4e00-\u9fff]", item) and len(item) <= 40), "")
            is_exact = bool(matches) or row["relevance"] <= 1
            region = CITY_INDEX["regions"].get(str(row["geoname_id"]), "")
            if row["country_code"] == "CN":
                region = PROVINCES.get(region, "")
            if is_exact and re.search(r"[一-鿿]", original):
                chinese = original
            results.append({
                "exact": is_exact,
                "region": region,
                "id": f"geonames-{row['name']}-{row['latitude']:.5f}-{row['longitude']:.5f}",
                "name": chinese or row["name"],
                "canonicalName": row["name"],
                "countryCode": row["country_code"],
                "lat": row["latitude"],
                "lng": row["longitude"],
                "tz": row["timezone"],
                "population": row["population"],
            })
        return results

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        path = parsed.path
        tile = re.fullmatch(r"/street/(\d{1,2})/(\d{1,6})/(\d{1,6})\.png", path)
        if tile:
            z, x, y = map(int, tile.groups())
            if z > 19 or max(x, y) >= 2 ** z:
                self.send_error(HTTPStatus.NOT_FOUND)
                return
            try:
                data = street_tile(z, x, y)
            except (OSError, ValueError):
                self.send_error(HTTPStatus.BAD_GATEWAY)
                return
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "image/png")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "public, max-age=604800")
            self.end_headers()
            self.wfile.write(data)
            return
        if path == "/api/forecast":
            if not self._require_user():
                return
            params = parse_qs(parsed.query)
            try:
                lat = round(float(params["lat"][0]), 4)
                lng = round(float(params["lng"][0]), 4)
                if not (-90 <= lat <= 90 and -180 <= lng <= 180):
                    raise ValueError
            except (KeyError, ValueError):
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "城市坐标无效"})
                return
            try:
                daily = daily_forecast(lat, lng, int(time.time() // 3600))
            except (OSError, ValueError, KeyError, TypeError):
                self._send_json(HTTPStatus.BAD_GATEWAY, {"error": "天气预报暂不可用"})
                return
            self._send_json(HTTPStatus.OK, daily)
            return
        if path == "/api/cities":
            params = parse_qs(parsed.query)
            query = (params.get("q") or [""])[0]
            limit = min(20, max(1, int((params.get("limit") or ["12"])[0])))
            self._send_json(HTTPStatus.OK, {"results": self._search_cities(query, limit, (params.get("country") or [""])[0].upper())})
            return
        if path == "/api/session":
            user = self._current_user()
            self._send_json(HTTPStatus.OK, {"user": public_user(user) if user else None})
            return
        if path == "/api/state":
            user = self._require_user()
            if not user:
                return
            self._send_json(HTTPStatus.OK, {"state": self._load_state(user["id"])})
            return
        if path.startswith("/data/") or path in {
            "/server.py",
            "/start.command",
            "/Dockerfile",
            "/docker-compose.yml",
        } or path.endswith((".db", ".db-shm", ".db-wal", ".py")):
            self.send_error(HTTPStatus.NOT_FOUND, "Not found")
            return
        super().do_GET()

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path == "/api/register":
            self._handle_register()
            return
        if path == "/api/login":
            self._handle_login()
            return
        if path == "/api/logout":
            self._discard_body()
            self._handle_logout()
            return
        self._discard_body()
        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})

    def do_PUT(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path != "/api/state":
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})
            return
        user = self._require_user()
        if not user:
            self._discard_body()
            return
        try:
            payload = self._json_body()
        except ValueError as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            return
        state = payload.get("state")
        if not isinstance(state, dict) or not isinstance(state.get("projects"), list):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "旅行数据格式不正确"})
            return
        serialized = json.dumps(state, ensure_ascii=False, separators=(",", ":"))
        with connect_db() as db:
            db.execute(
                """
                INSERT INTO user_states(user_id, data, updated_at) VALUES (?, ?, ?)
                ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
                """,
                (user["id"], serialized, iso_now()),
            )
        self._send_json(HTTPStatus.OK, {"ok": True, "updatedAt": iso_now()})

    def _handle_register(self) -> None:
        try:
            payload = self._json_body()
        except ValueError as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            return
        account_id = str(payload.get("accountId", "")).strip()
        display_name = str(payload.get("displayName", "")).strip()
        password = str(payload.get("password", ""))
        if not ACCOUNT_ID_RE.fullmatch(account_id):
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"error": "账号 ID 需为 3–24 位字母、数字、下划线或短横线"},
            )
            return
        if not (1 <= len(display_name) <= 30):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "昵称需为 1–30 个字符"})
            return
        if not (6 <= len(password) <= 128):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "密码至少需要 6 位"})
            return
        encoded_hash, encoded_salt = create_password_record(password)
        try:
            with connect_db() as db:
                cursor = db.execute(
                    """
                    INSERT INTO users(account_id, display_name, password_hash, password_salt, created_at)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (account_id, display_name, encoded_hash, encoded_salt, iso_now()),
                )
                user_id = int(cursor.lastrowid)
                db.execute(
                    "INSERT INTO user_states(user_id, data, updated_at) VALUES (?, ?, ?)",
                    (user_id, json.dumps(EMPTY_STATE, ensure_ascii=False), iso_now()),
                )
                user = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        except sqlite3.IntegrityError:
            self._send_json(HTTPStatus.CONFLICT, {"error": "这个账号 ID 已经被使用"})
            return
        cookie = self._new_session_cookie(user_id)
        self._send_json(
            HTTPStatus.CREATED,
            {"user": public_user(user), "state": self._load_state(user_id)},
            cookie,
        )

    def _handle_login(self) -> None:
        try:
            payload = self._json_body()
        except ValueError as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            return
        account_id = str(payload.get("accountId", "")).strip()
        password = str(payload.get("password", ""))
        with connect_db() as db:
            user = db.execute("SELECT * FROM users WHERE account_id = ?", (account_id,)).fetchone()
            if not user or not verify_password(password, user["password_hash"], user["password_salt"]):
                self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "账号 ID 或密码不正确"})
                return
            db.execute("UPDATE users SET last_login_at = ? WHERE id = ?", (iso_now(), user["id"]))
        cookie = self._new_session_cookie(user["id"])
        self._send_json(
            HTTPStatus.OK,
            {"user": public_user(user), "state": self._load_state(user["id"])},
            cookie,
        )

    def _handle_logout(self) -> None:
        token = self._session_token()
        if token:
            with connect_db() as db:
                db.execute("DELETE FROM sessions WHERE token = ?", (token,))
        self._send_json(HTTPStatus.OK, {"ok": True}, self._clear_cookie())


def main() -> None:
    init_db()
    mimetypes.add_type("application/javascript", ".js")
    mimetypes.add_type("image/svg+xml", ".svg")
    server = ThreadingHTTPServer((HOST, PORT), TravelMapHandler)
    print("My Travel Map is running")
    print(f"URL: http://{HOST}:{PORT}")
    print(f"Database: {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping My Travel Map")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
