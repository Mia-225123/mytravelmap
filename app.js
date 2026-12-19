(() => {
  "use strict";

  const STORAGE_KEY = "my-travel-map-v1";
  const APP_VERSION = 4;

  const TYPE_META = {
    transport: { label: "交通", icon: "transport" },
    sight: { label: "景点", icon: "sight" },
    food: { label: "餐饮", icon: "food" },
    stay: { label: "住宿", icon: "stay" },
    shopping: { label: "购物", icon: "shopping" },
    other: { label: "其他", icon: "other" }
  };

  const CATEGORY_META = {
    transport: { label: "交通", color: "#5d8791" },
    sight: { label: "景点", color: "#6f9477" },
    food: { label: "餐饮", color: "#e17451" },
    stay: { label: "住宿", color: "#9782b3" },
    shopping: { label: "购物", color: "#d2a04d" },
    other: { label: "其他", color: "#999b94" }
  };

  function mapLanguage(country = "") {
    const map = {
      "中国":"zh-CN", "日本":"ja", "韩国":"ko", "俄罗斯":"ru", "法国":"fr", "德国":"de", "意大利":"it", "西班牙":"es", "葡萄牙":"pt", "荷兰":"nl", "土耳其":"tr", "泰国":"th", "越南":"vi", "印度":"hi", "阿联酋":"ar", "沙特阿拉伯":"ar", "埃及":"ar", "摩洛哥":"ar", "巴西":"pt", "墨西哥":"es", "阿根廷":"es", "美国":"en", "英国":"en", "加拿大":"en", "澳大利亚":"en", "新西兰":"en"
    };
    return map[country] || "en";
  }

  const PROVIDERS = {
    yandex: {
      label: "Yandex Maps",
      short: "Yandex",
      icon: "map",
      color: "#ef3f3f",
      build: (item) => item.lat && item.lng
        ? `https://yandex.com/maps/?ll=${item.lng}%2C${item.lat}&z=16&pt=${item.lng}%2C${item.lat}%2Cpm2rdm&lang=${item.country === "俄罗斯" ? "ru_RU" : mapLanguage(item.country) === "zh-CN" ? "zh_CN" : "en_US"}`
        : `https://yandex.com/maps/?text=${encodeURIComponent(item.location || item.title)}&lang=${item.country === "俄罗斯" ? "ru_RU" : "en_US"}`
    },
    google: {
      label: "Google Maps",
      short: "Google",
      icon: "pin",
      color: "#4285f4",
      build: (item) => item.lat && item.lng
        ? `https://www.google.com/maps/search/?api=1&query=${item.lat}%2C${item.lng}&hl=${mapLanguage(item.country)}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location || item.title)}&hl=${mapLanguage(item.country)}`
    },
    twogis: {
      label: "2GIS",
      short: "2GIS",
      icon: "map",
      color: "#2eab5b",
      build: (item) => item.lat && item.lng
        ? `https://2gis.ru/search/${item.lat}%2C${item.lng}`
        : `https://2gis.ru/search/${encodeURIComponent(item.location || item.title)}`
    },
    amap: {
      label: "高德地图",
      short: "高德",
      icon: "navigation",
      color: "#1677ff",
      build: (item) => item.lat && item.lng
        ? `https://uri.amap.com/marker?position=${item.lng}%2C${item.lat}&name=${encodeURIComponent(item.title)}&callnative=1`
        : `https://uri.amap.com/search?keyword=${encodeURIComponent(item.location || item.title)}&callnative=1`
    },
    osm: {
      label: "OpenStreetMap",
      short: "OSM",
      icon: "map",
      color: "#6f9477",
      build: (item) => item.lat && item.lng
        ? `https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lng}#map=16/${item.lat}/${item.lng}`
        : `https://www.openstreetmap.org/search?query=${encodeURIComponent(item.location || item.title)}`
    },
    custom: {
      label: "自定义地图",
      short: "自定义",
      icon: "map",
      color: "#8b6c8b",
      build: (item) => item.customMapOpenUrl || item.location || item.title
    }
  };

  const THEMES = {
    forest: {
      label: "松林",
      title: "松林晨雾",
      description: "墨绿、米白与陶土色，适合山林、古镇和城市漫游。",
      meta: "#17332f",
      swatches: ["#17332f", "#f4f0e8", "#e17451", "#e9b86a"]
    },
    desert: {
      label: "沙漠",
      title: "沙漠日落",
      description: "沙丘金、赭石与暖白，适合沙漠、公路和旷野旅行。",
      meta: "#8a572d",
      swatches: ["#5b3f25", "#f3e4c3", "#c96a32", "#e3b44f"]
    },
    ocean: {
      label: "海岸",
      title: "海岸晴空",
      description: "海水蓝、海盐白与珊瑚色，适合海岛、潜水与沿海公路。",
      meta: "#1c5967",
      swatches: ["#1c5967", "#e5f1f2", "#ec775b", "#eac476"]
    },
    snow: {
      label: "雪原",
      title: "雪原白昼",
      description: "冰川蓝灰与雾白，适合雪国、极光和冬季城市。",
      meta: "#345768",
      swatches: ["#345768", "#eef4f5", "#6e99a9", "#d1b77c"]
    },
    city: {
      label: "城市",
      title: "城市灯火",
      description: "钢蓝、石板灰与暖橙灯光，适合都市、建筑和夜游。",
      meta: "#273845",
      swatches: ["#273845", "#edf0f2", "#df654b", "#e5b75c"]
    }
  };

  const MAP_STYLES = {
    street: { label: "街道" },
    satellite: { label: "卫星" },
    terrain: { label: "地形" }
  };

  const ICON_PATHS = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    wallet: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H19a2 2 0 0 1 2 2v13H6a2 2 0 0 1-2-2V6.5Z"/><path d="M4 7h14M16 12h5v4h-5a2 2 0 0 1 0-4Z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 20"/>',
    sparkles: '<path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15ZM5 14l.7 1.8 1.8.7-1.8.7L5 19l-.7-1.8-1.8-.7 1.8-.7L5 14Z"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h3a4 4 0 0 0 4-4v-3a4 4 0 0 1 4-4h-1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    edit: '<path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="m14 7 3 3"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    camera: '<path d="M5 7h3l1.5-2h5L16 7h3a2 2 0 0 1 2 2v9H3V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/>',
    transport: '<path d="M5 17h14V7a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v10Z"/><path d="M5 11h14M8 17v3M16 17v3M8 14h.01M16 14h.01"/>',
    plane: '<path d="M2 16.5 21 9l-2-3-7 2-5-6H4l3 7-5 2v5.5Z"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M8 7h8M8 11h.01M16 11h.01M8 17l-2 3M16 17l2 3M8 14h8"/>',
    food: '<path d="M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c2 2 2 5 0 7v11"/>',
    stay: '<path d="M3 19V9h18v10M3 13h18M6 9V6h5a2 2 0 0 1 2 2v1"/><path d="M3 19h18"/>',
    sight: '<path d="M3 21h18M5 21V9m4 12V9m6 12V9m4 12V9M3 9l9-6 9 6H3Z"/>',
    shopping: '<path d="M6 8h12l1 13H5L6 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    other: '<circle cx="12" cy="12" r="9"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
    navigation: '<path d="m21 3-7 18-3-8-8-3 18-7Z"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    note: '<path d="M5 3h11l4 4v14H5V3Z"/><path d="M16 3v5h4M8 12h8M8 16h6"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M19 12a7 7 0 1 0-2 5"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .8-7.9A6 6 0 0 0 6.3 8.7 4.5 4.5 0 0 0 7 18Z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.3 5.7L8 16l2.3-5.7L16 8Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    more: '<circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>',
    alert: '<path d="M12 3 2.8 20h18.4L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9" r="1" fill="currentColor" stroke="none"/><path d="M12 21a2 2 0 0 1 0-4h1a2 2 0 0 0 1.6-3.2 8.6 8.6 0 0 0-2.6-2.1"/>',
    locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>' 
  };

  function icon(name, className = "") {
    const path = ICON_PATHS[name] || ICON_PATHS.other;
    return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  const uid = (prefix = "id") => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function attr(value = "") {
    return escapeHtml(value);
  }

  function parseNumber(value, fallback = 0) {
    const number = Number(String(value ?? "").replaceAll(",", ""));
    return Number.isFinite(number) ? number : fallback;
  }

  function formatMoney(value, currency = "CNY") {
    const amount = Number(value || 0);
    const code = String(currency || "CNY").toUpperCase();
    try {
      return new Intl.NumberFormat("zh-CN", {
        style: "currency",
        currency: code,
        maximumFractionDigits: 2,
        minimumFractionDigits: 0
      }).format(amount);
    } catch (error) {
      return `${code} ${amount.toLocaleString("zh-CN", { maximumFractionDigits: 2 })}`;
    }
  }

  function shortMoney(value) {
    const amount = Number(value || 0);
    if (amount >= 10000) return `¥${(amount / 10000).toFixed(1)}w`;
    return `¥${Math.round(amount).toLocaleString("zh-CN")}`;
  }

  function formatDuration(minutes) {
    const value = Number(minutes || 0);
    if (!value) return "未填写";
    const hours = Math.floor(value / 60);
    const mins = value % 60;
    if (!hours) return `${mins} 分钟`;
    return mins ? `${hours} 小时 ${mins} 分` : `${hours} 小时`;
  }

  const CURATED_PLACES = Array.isArray(window.MY_TRAVEL_PLACES) ? window.MY_TRAVEL_PLACES : [];
  const CURATED_AIRPORT_CODES = new Set(CURATED_PLACES.filter((place) => place.type === "airport" && place.iata).map((place) => place.iata));
  const GLOBAL_AIRPORTS = Array.isArray(window.MY_TRAVEL_AIRPORTS) ? window.MY_TRAVEL_AIRPORTS
    .filter((row) => row[3] && !CURATED_AIRPORT_CODES.has(row[3]))
    .map((row) => ({
      id: `global-airport-${row[3]}`,
      name: row[0],
      city: row[1],
      country: row[2],
      iata: row[3],
      icao: row[4],
      lat: row[5],
      lng: row[6],
      tz: row[7],
      keywords: row[8],
      type: "airport",
      subtitle: `${row[1]} · ${row[2]} · ${row[3]}`
    })) : [];
  const PLACES = [...CURATED_PLACES, ...GLOBAL_AIRPORTS];
  let activePlaceInput = null;
  let activePlaceSuggestions = [];
  let activePlaceIndex = -1;
  let placeSearchSerial = 0;
  let placeSearchTimer = null;

  function normalizeSearch(value) {
    return String(value || "").toLowerCase().replace(/[\s·,，。()（）\-_/]+/g, "");
  }

  function placeTypeLabel(type) {
    return { airport: "机场", station: "火车站", city: "城市", attraction: "景点", food: "餐饮", shopping: "购物", lodging: "酒店" }[type] || "地点";
  }

  function placeIcon(type) {
    return type === "airport" || type === "station" ? "train" : type === "city" ? "pin" : type === "food" ? "food" : type === "shopping" ? "shopping" : type === "lodging" ? "stay" : "sight";
  }

  function placeMatchesFilter(place, filter) {
    if (!filter) return true;
    if (filter === "food") return ["food", "restaurant", "cafe", "bar"].includes(place.type);
    if (filter === "shopping") return ["shopping", "shop", "market"].includes(place.type);
    if (filter === "lodging") return ["lodging", "hotel", "guest_house"].includes(place.type);
    return place.type === filter;
  }

  function searchPlaces(query, filter = "") {
    const term = normalizeSearch(query);
    if (!term) {
      return PLACES
        .filter((place) => placeMatchesFilter(place, filter))
        .filter((place) => !filter || ["pkx", "pek", "pvg", "city-tokyo", "city-beijing", "berlin-hbf", "forbidden-city", "eiffel"].includes(place.id))
        .slice(0, 8);
    }
    return PLACES
      .filter((place) => placeMatchesFilter(place, filter))
      .map((place) => {
        const name = normalizeSearch(place.name);
        const haystack = normalizeSearch(`${place.name} ${place.city} ${place.country} ${place.subtitle} ${place.keywords} ${place.iata || ""}`);
        let score = -1;
        if (name.startsWith(term)) score = 100;
        else if (name.includes(term)) score = 80;
        else if (haystack.includes(term)) score = 60;
        else {
          const tokens = String(query).toLowerCase().split(/\s+/).filter(Boolean).map(normalizeSearch);
          if (tokens.length && tokens.every((token) => haystack.includes(token))) score = 40;
        }
        if (place.type === "airport" && term.length >= 2) score += 4;
        return { place, score };
      })
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score || a.place.name.length - b.place.name.length)
      .slice(0, 10)
      .map((entry) => entry.place);
  }

  async function searchRemotePlaces(query, filter, bias) {
    if (!query.trim() || !["city", "station", "attraction", "food", "shopping", "lodging"].includes(filter)) return [];
    if (filter === "city") {
      try {
        const qualified = query.trim().match(/^([A-Z]{2}|[一-鿿]+)\s+(.+)$/);
        let countryCode = "";
        if (qualified) {
          countryCode = /^[A-Z]{2}$/.test(qualified[1]) ? qualified[1] : countryCodes.get(qualified[1]) || "";
        }
        const term = countryCode ? qualified[2] : query.trim();
        const response = await fetch("/api/cities?" + new URLSearchParams({q:term, country:countryCode, limit:12}));
        if (response.ok) {
          const data = await response.json();
          const cities = (data.results || []).map((city) => {
            const country = countryNames.of(city.countryCode) || city.countryCode;
            return {
              id: city.id,
              exact: city.exact,
              region: city.region,
              countryCode: city.countryCode,
              qualified: Boolean(countryCode),
              canonicalName: city.canonicalName,
              name: city.name,
              type: "city",
              city: city.name,
              country,
              subtitle: [country, city.region, city.canonicalName].filter(Boolean).join(" · "),
              keywords: `${city.name} ${city.canonicalName} ${city.countryCode} ${country}`,
              lat: city.lat,
              lng: city.lng,
              tz: city.tz || "",
              remote: true
            };
          });
          if (cities.length) return cities;
        }
      } catch (error) {
        console.warn("Global city search failed:", error);
      }
    }
    const tagMap = { city: "place", station: "railway", attraction: "tourism", food: "amenity", shopping: "shop", lodging: "tourism" };
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query.trim())}&limit=12${filter==="attraction"?"&osm_tag=tourism&osm_tag=historic&osm_tag=leisure&osm_tag=amenity:place_of_worship"+(bias?.lat&&bias?.lng?"&lat="+Number(bias.lat)+"&lon="+Number(bias.lng):""):"&lang=en&osm_tag="+tagMap[filter]}`, { signal: controller.signal });
      if (!response.ok) return [];
      const data = await response.json();
      return (data.features || []).map((feature) => {
        const props = feature.properties || {};
        const coords = feature.geometry?.coordinates;
        if (!coords) return null;
        const allowed = filter === "city"
          ? props.osm_key === "place" && ["city", "town"].includes(props.osm_value)
          : filter === "station"
            ? props.osm_key === "railway" && ["station", "halt"].includes(props.osm_value)
            : filter === "attraction"
              ? props.osm_key==="historic"||["attraction","museum","viewpoint","gallery","artwork","theme_park","zoo","aquarium","park","garden","place_of_worship"].includes(props.osm_value)
              : filter === "food"
                ? props.osm_key === "amenity" && ["restaurant", "cafe", "bar", "fast_food"].includes(props.osm_value)
                : filter === "shopping"
                  ? props.osm_key === "shop"
                  : props.osm_key === "tourism" && ["hotel", "guest_house", "apartment", "hostel"].includes(props.osm_value);
        if (!allowed) return null;
        const name = props.name || props.street || query.trim();
        const placeType = filter === "lodging" ? "lodging" : filter;
        return {
          id: `photon-${props.osm_type || "p"}-${props.osm_id || name}`,
          name,
          type: placeType,
          countryCode:props.countrycode,
          address:[props.city||props.locality,props.street,props.housenumber].filter(Boolean).join(" "),
          city: props.city || props.locality || props.district || "",
          country: props.country || "",
          subtitle: [props.city || props.locality, props.country, props.street].filter(Boolean).join(" · "),
          keywords: `${name} ${props.city || ""} ${props.street || ""} ${props.country || ""}`,
          lat: Number(coords[1]),
          lng: Number(coords[0]),
          tz: "",
          remote: true
        };
      }).filter(Boolean);
    } catch (error) {
      return [];
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function ensurePlacePanel() {
    let panel = $("#placeSuggestionPanel");
    if (panel) return panel;
    panel = document.createElement("div");
    panel.id = "placeSuggestionPanel";
    panel.className = "place-suggestion-panel hidden";
    panel.setAttribute("role", "listbox");
    panel.addEventListener("mousedown", (event) => event.preventDefault());
    document.body.appendChild(panel);
    return panel;
  }

  function hidePlaceSuggestions() {
    const panel = ensurePlacePanel();
    panel.classList.add("hidden");
    activePlaceSuggestions = [];
    activePlaceIndex = -1;
  }

  function renderPlaceSuggestions() {
    const panel = ensurePlacePanel();
    if (!activePlaceInput || !activePlaceSuggestions.length) {
      panel.classList.add("hidden");
      return;
    }
    panel.innerHTML = activePlaceSuggestions.map((place, index) => `
      <button class="place-suggestion ${index === activePlaceIndex ? "active" : ""}" data-action="select-place-suggestion" data-place-id="${attr(place.id)}" role="option" aria-selected="${index === activePlaceIndex}">
        <span class="place-suggestion-icon ${place.type}">${icon(placeIcon(place.type))}</span>
        <span class="place-suggestion-copy">
          <strong>${escapeHtml(place.name)}</strong>
          <small>${escapeHtml(place.subtitle || placeTypeLabel(place.type))}</small>
        </span>
        <span class="place-suggestion-meta">${place.iata ? `<b>${escapeHtml(place.iata)}</b>` : placeTypeLabel(place.type)}${place.tz ? `<small>${escapeHtml(place.tz.split("/").pop().replaceAll("_", " "))}</small>` : ""}</span>
      </button>
    `).join("") + `<button class="place-custom-option" data-action="use-custom-place">${icon("edit")} 使用“${escapeHtml(activePlaceInput.value.trim())}”作为自定义输入</button>`;
    const rect = activePlaceInput.getBoundingClientRect();
    const width = Math.min(430, Math.max(rect.width, 285));
    const left = Math.min(window.innerWidth - width - 12, Math.max(12, rect.left));
    const estimatedHeight = Math.min(360, 58 * activePlaceSuggestions.length + 10);
    const below = rect.bottom + 7;
    const top = below + estimatedHeight > window.innerHeight - 12 ? Math.max(12, rect.top - estimatedHeight - 7) : below;
    panel.style.width = `${width}px`;
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    panel.classList.remove("hidden");
  }

  function showPlaceSuggestions(input) {
    if (!input || input.disabled) return;
    window.clearTimeout(placeSearchTimer);
    const serial = ++placeSearchSerial;
    activePlaceInput = input;
    const filter = input.dataset.placeFilter || "";
    const query = input.dataset.placeAutocomplete === "project-destination"
      ? input.value.split(/→|->|\/|、|,|，/).pop().trim() : input.value;
    const sight=filter==="attraction"&&input.form?.fillSight;
    if(sight&&(!query.trim()||input.dataset.selectedLabel===query||/^https?:/i.test(query))){hidePlaceSuggestions();return}
    const localResults = searchPlaces(query, filter);
    const city=sight?activeProject()?.cities.find(c=>c.id===findDay(activeProject(),input.form.elements.namedItem("dayId").value)?.cityId):null;
    const nearby=p=>!city?.lat||!city?.lng||L.latLng(city.lat,city.lng).distanceTo([p.lat,p.lng])<100000;
    if(sight)localResults.sort((a,b)=>Number(nearby(b))-Number(nearby(a)));
    if (filter === "city" && query.trim()) {
      const exact = localResults.find(p => normalizeSearch(p.name) === normalizeSearch(query));
      if (exact) localResults.splice(0, localResults.length, exact);
      else localResults.length = 0;
    }
    activePlaceSuggestions = localResults;
    activePlaceIndex = activePlaceSuggestions.length ? 0 : -1;
    renderPlaceSuggestions();
    if (!filter || filter === "airport" || query.trim().length < 2) return;
    placeSearchTimer = window.setTimeout(async () => {
      if(sight){
        const exact=localResults.filter(p=>normalizeSearch(p.name)===normalizeSearch(query)&&nearby(p));
        if(exact.length===1&&!input.form.elements.namedItem("sightLocationLink").value&&serial===placeSearchSerial&&input.isConnected){
          sight(exact[0],input);hidePlaceSuggestions();return;
        }
      }
      const remoteResults = await searchRemotePlaces(query, filter,city);
      if (serial !== placeSearchSerial || activePlaceInput !== input || !input.isConnected) return;
      if(sight){
        remoteResults.sort((a,b)=>Number(nearby(b))-Number(nearby(a)));
        const hits=remoteResults.filter(p=>nearby(p)&&normalizeSearch(p.name)===normalizeSearch(query));
        if(!localResults.length&&hits.length===1&&!input.form.elements.namedItem("sightLocationLink").value){
          sight(hits[0],input);hidePlaceSuggestions();return;
        }
        input.form.poiStatus.textContent=localResults.length||remoteResults.length?"请选择对应的景点，核对所在城市。":"未找到匹配地点，可手动填写地址和链接。";
        if(document.activeElement!==input)return;
      }
      if (filter === "city" && remoteResults.length) {
        const exactLocal = localResults.filter(p => normalizeSearch(p.name) === normalizeSearch(query));
        activePlaceSuggestions = remoteResults.some(p => p.exact) ? [] : exactLocal;
      }
      const seen = new Set(activePlaceSuggestions.map((place) => normalizeSearch(`${place.name}|${place.lat}|${place.lng}`)));
      remoteResults.forEach((place) => {
        const key = normalizeSearch(`${place.name}|${place.lat}|${place.lng}`);
        if (!seen.has(key)) {
          seen.add(key);
          activePlaceSuggestions.push(place);
        }
      });
      activePlaceSuggestions = activePlaceSuggestions.slice(0, 10);
      activePlaceIndex = 0;
      renderPlaceSuggestions();
    }, 220);
  }

  function clearSelectedPlace(input) {
    if (!input) return;
    input.dataset.selectedLabel = "";
    if (input.dataset.placeAutocomplete === "city-record") {
      input.selectedCity = null;
      for (const key of ["country", "lat", "lng", "tz"]) input.form.elements[key].value = "";
    }
    const row = input.closest("[data-transport-row]");
    if (row) {
      const prefix = input.dataset.placeAutocomplete === "segment-from" ? "from" : "to";
      row.querySelector(`[data-segment="${prefix}Timezone"]`).value = "";
      row.querySelector(`[data-segment="${prefix}Lat"]`).value = "";
      row.querySelector(`[data-segment="${prefix}Lng"]`).value = "";
      row.querySelector(`[data-segment="${prefix}City"]`).value = "";
      row.querySelector(`[data-segment="${prefix}Country"]`).value = "";
      row.querySelector(`[data-segment="${prefix}Currency"]`).value = "";
      updateTransportTimeSummary(row);
    } else if (input.dataset.placeAutocomplete === "location") {
      const form = input.closest('form[data-form="item"]');
      if (form) {
        form.querySelector('input[name="lat"]').value = "";
        form.querySelector('input[name="lng"]').value = "";
      }
    }
  }

  function applyPlaceToInput(input, place) {
    if (!place || !input) return;
    if (input.dataset.placeAutocomplete === "project-destination") {
      const prefix = input.value.match(/^.*(?:→|->|\/|、|,|，)\s*/)?.[0] || "";
      const label = place.qualified ? place.country + " " + place.name : place.name;
      input.value = prefix + label;
      input.dataset.selectedLabel = input.value;
      input.cityChoices ||= new Map();
      input.cityChoices.set(normalizeSearch(label), place);
      return;
    }
    if(input.dataset.placeFilter==="attraction"&&input.form?.fillSight){
      input.form.fillSight(place,input);return;
    }
    input.value = place.name;
    input.dataset.selectedLabel = place.name;
    const row = input.closest("[data-transport-row]");
    if (row) {
      const prefix = input.dataset.placeAutocomplete === "segment-from" ? "from" : "to";
      row.querySelector(`[data-segment="${prefix}Timezone"]`).value = place.tz || "";
      row.querySelector(`[data-segment="${prefix}Lat"]`).value = place.lat ?? "";
      row.querySelector(`[data-segment="${prefix}Lng"]`).value = place.lng ?? "";
      row.querySelector(`[data-segment="${prefix}City"]`).value = place.city || "";
      row.querySelector(`[data-segment="${prefix}Country"]`).value = place.country || "";
      row.querySelector(`[data-segment="${prefix}Currency"]`).value = COUNTRY_CURRENCIES[place.country] || "USD";
      if (prefix === "from") {
        const costCurrency = row.querySelector('[data-segment="costCurrency"]');
        if (costCurrency && costCurrency.dataset.currencyTouched !== "1") {
          costCurrency.value = normalizeCurrency(COUNTRY_CURRENCIES[place.country] || "CNY");
        }
      }
      updateTransportTimeSummary(row);
    } else if (input.dataset.placeAutocomplete === "location") {
      const form = input.closest('form[data-form="item"]');
      if (form) {
        form.querySelector('input[name="lat"]').value = place.lat ?? "";
        form.querySelector('input[name="lng"]').value = place.lng ?? "";
        if (form.querySelector('input[name="country"]')) form.querySelector('input[name="country"]').value = place.country || "";
      }
    } else if (input.dataset.placeAutocomplete === "sight-origin") {
      const form = input.closest('form[data-form="item"]');
      if (form) {
        form.querySelector('input[name="sightOriginLat"]').value = place.lat ?? "";
        form.querySelector('input[name="sightOriginLng"]').value = place.lng ?? "";
        form.querySelector('input[name="sightOriginTimezone"]').value = place.tz || "";
        form.querySelector('input[name="sightOriginCity"]').value = place.city || "";
        form.querySelector('input[name="sightOriginCountry"]').value = place.country || "";
        form.querySelector('input[name="sightOriginCurrency"]').value = COUNTRY_CURRENCIES[place.country] || "";
      }
    } else if (input.dataset.placeAutocomplete === "city-record") {
      input.selectedCity = place;
      const form = input.closest('form[data-form="add-city"]');
      if (form) {
        form.querySelector('input[name="country"]').value = place.country || "";
        form.querySelector('input[name="lat"]').value = place.lat ?? "";
        form.querySelector('input[name="lng"]').value = place.lng ?? "";
        form.querySelector('input[name="tz"]').value = place.tz || "";
      }
    } else if (input.dataset.placeAutocomplete === "accommodation-address") {
      const form = input.closest('form[data-form="accommodation"]');
      if (form) {
        form.querySelector('input[name="lat"]').value = place.lat ?? "";
        form.querySelector('input[name="lng"]').value = place.lng ?? "";
        updateAccommodationMapPreview(form);
      }
    }
  }

  function selectPlaceSuggestion(placeId) {
    const place = activePlaceSuggestions.find(entry => entry.id === placeId) || PLACES.find(entry => entry.id === placeId);
    const input = activePlaceInput;
    if (!place || !input) return;
    applyPlaceToInput(input, place);
    hidePlaceSuggestions();
    input.focus();
  }

  async function resolvePlaceInput(input) {
    if (!input || !String(input.value || "").trim()) return;
    const filter = input.dataset.placeFilter || "";
    if (filter === "city" || filter==="attraction"&&input.form?.fillSight) return;
    const matches = searchPlaces(input.value, filter);
    if (matches.length) {
      const isTransportEndpoint = input.dataset.placeAutocomplete?.startsWith("segment-");
      const place = isTransportEndpoint && filter === "airport" ? matches.find((entry) => entry.type === "airport") || matches[0] : matches[0];
      const term = normalizeSearch(input.value);
      const exact = normalizeSearch(place.name) === term || normalizeSearch(place.keywords || "").includes(term);
      if (exact) {
        applyPlaceToInput(input, place);
        return;
      }
    }
    if (["location", "accommodation-address", "city-record"].includes(input.dataset.placeAutocomplete) && input.value.trim().length >= 2) {
      const remote = await searchRemotePlaces(input.value, filter || (input.dataset.placeAutocomplete === "accommodation-address" ? "lodging" : "city"));
      if (remote[0]) applyPlaceToInput(input, remote[0]);
    }
  }

  function timeToMinutes(timeString) {
    if (!timeString) return null;
    const [hours, minutes] = String(timeString).split(":").map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
    return hours * 60 + minutes;
  }

  function zonedDateTimeToUtcMs(dateString, timeString, timeZone) {
    const minutes = timeToMinutes(timeString);
    if (minutes === null) return null;
    const [year, month, day] = String(dateString).split("-").map(Number);
    const utcGuess = Date.UTC(year, month - 1, day, Math.floor(minutes / 60), minutes % 60);
    if (!timeZone) return utcGuess;
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(new Date(utcGuess));
      const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]));
      const localAsUtc = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute);
      return utcGuess - (localAsUtc - utcGuess);
    } catch (error) {
      return utcGuess;
    }
  }

  function formatUtcOffset(minutes) {
    if (!Number.isFinite(minutes)) return "";
    const sign = minutes >= 0 ? "+" : "−";
    const absolute = Math.abs(minutes);
    const hours = Math.floor(absolute / 60);
    const mins = absolute % 60;
    return `UTC${sign}${hours}${mins ? `:${String(mins).padStart(2, "0")}` : ""}`;
  }

  function calculateTransportTiming(segment, dateString) {
    const startMinutes = timeToMinutes(segment.startTime);
    const endMinutes = timeToMinutes(segment.endTime);
    if (startMinutes === null || endMinutes === null) return { durationMinutes: 0, timezoneDiffMinutes: 0, fromOffset: null, toOffset: null };
    const startUtc = zonedDateTimeToUtcMs(dateString, segment.startTime, segment.fromTimezone);
    let endUtc = zonedDateTimeToUtcMs(dateString, segment.endTime, segment.toTimezone);
    if (startUtc === null || endUtc === null) return { durationMinutes: 0, timezoneDiffMinutes: 0, fromOffset: null, toOffset: null };
    const naiveStart = Date.UTC(Number(dateString.slice(0, 4)), Number(dateString.slice(5, 7)) - 1, Number(dateString.slice(8, 10)), Math.floor(startMinutes / 60), startMinutes % 60);
    const naiveEnd = Date.UTC(Number(dateString.slice(0, 4)), Number(dateString.slice(5, 7)) - 1, Number(dateString.slice(8, 10)), Math.floor(endMinutes / 60), endMinutes % 60);
    const fromOffset = Math.round((naiveStart - startUtc) / 60000);
    const toOffset = Math.round((naiveEnd - endUtc) / 60000);
    if (endUtc < startUtc) endUtc += 24 * 60 * 60 * 1000;
    const durationMinutes = Math.max(0, Math.round((endUtc - startUtc) / 60000));
    const timezoneDiffMinutes = toOffset - fromOffset;
    return { durationMinutes, timezoneDiffMinutes, fromOffset, toOffset };
  }

  function updateTransportTimeSummary(row) {
    if (!row) return;
    const mode = row.querySelector('[data-segment="mode"]')?.value || "other";
    if (isLocalTransportMode(mode)) {
      scheduleLocalTransportCalculation(row);
      return;
    }
    const form = row.closest('form[data-form="item"]');
    const dayId = form?.querySelector('input[name="dayId"]')?.value;
    const project = activeProject();
    const day = project && dayId ? findDay(project, dayId) : activeDay();
    const segment = {
      startTime: row.querySelector('[data-segment="startTime"]')?.value || "",
      endTime: row.querySelector('[data-segment="endTime"]')?.value || "",
      fromTimezone: row.querySelector('[data-segment="fromTimezone"]')?.value || "",
      toTimezone: row.querySelector('[data-segment="toTimezone"]')?.value || ""
    };
    const result = calculateTransportTiming(segment, day?.date || todayString());
    row.dataset.durationMinutes = String(result.durationMinutes);
    row.dataset.timezoneDiffMinutes = String(result.timezoneDiffMinutes);
    row.dataset.autoReady = "";
    const resultNode = row.querySelector("[data-transport-time]");
    if (!resultNode) return;
    if (!segment.startTime || !segment.endTime) {
      resultNode.textContent = "填写当地开始和结束时间后自动计算";
      return;
    }
    const tzRecognized = segment.fromTimezone || segment.toTimezone;
    resultNode.innerHTML = `<strong>预计耗时 ${formatDuration(result.durationMinutes || 0)}</strong><span>${result.fromOffset !== null && result.toOffset !== null ? `${formatUtcOffset(result.fromOffset)} → ${formatUtcOffset(result.toOffset)}` : "未识别机场时区，按同一时区计算"}${result.timezoneDiffMinutes ? ` · 当地时差 ${result.timezoneDiffMinutes > 0 ? "+" : ""}${(result.timezoneDiffMinutes / 60).toFixed(result.timezoneDiffMinutes % 60 ? 1 : 0)} 小时` : ""}${!tzRecognized ? " · 选择机场可自动换算" : ""}</span>`;
  }

  function roundUpToFive(minutes) {
    return Math.max(5, Math.ceil(Number(minutes || 0) / 5) * 5);
  }

  function currentTimeInZone(timeZone) {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: timeZone || "Asia/Shanghai",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).format(new Date());
    } catch (error) {
      return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
    }
  }

  function addMinutesToClock(timeString, minutes) {
    const base = timeToMinutes(timeString) || 0;
    const result = (base + Math.max(0, Math.round(minutes || 0))) % 1440;
    return `${String(Math.floor(result / 60)).padStart(2, "0")}:${String(result % 60).padStart(2, "0")}`;
  }

  function haversineDistanceKm(fromLat, fromLng, toLat, toLng) {
    const radius = 6371;
    const dLat = (toLat - fromLat) * Math.PI / 180;
    const dLng = (toLng - fromLng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(fromLat * Math.PI / 180) * Math.cos(toLat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function fetchRouteMetrics(segment, mode) {
    const fromLat = Number(segment.fromLat);
    const fromLng = Number(segment.fromLng);
    const toLat = Number(segment.toLat);
    const toLng = Number(segment.toLng);
    if (![fromLat, fromLng, toLat, toLng].every(Number.isFinite)) {
      throw new Error("始末地点缺少坐标");
    }
    const profile = mode === "walk" ? "routed-foot" : "routed-car";
    const cacheKey = `${profile}|${fromLat.toFixed(5)},${fromLng.toFixed(5)}|${toLat.toFixed(5)},${toLng.toFixed(5)}`;
    if (routeMetricsCache[cacheKey]) return routeMetricsCache[cacheKey];
    const url = `https://routing.openstreetmap.de/${profile}/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=false&alternatives=false&steps=false`;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const route = data.routes?.[0];
      if (!route) throw new Error("No route");
      const result = {
        distanceKm: Number(route.distance) / 1000,
        routeMinutes: Number(route.duration) / 60,
        source: "OSM Routing"
      };
      routeMetricsCache[cacheKey] = result;
      return result;
    } catch (error) {
      const directDistance = haversineDistanceKm(fromLat, fromLng, toLat, toLng);
      const roadFactor = mode === "walk" ? 1.15 : 1.28;
      const speed = { walk: 4.8, bus: 18, metro: 32, taxi: 30, drive: 36 }[mode] || 28;
      return {
        distanceKm: directDistance * roadFactor,
        routeMinutes: directDistance * roadFactor / speed * 60,
        source: "距离估算"
      };
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function formatIsoClock(isoString, timeZone) {
    if (!isoString) return "";
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: timeZone || "Asia/Shanghai",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).format(new Date(isoString));
    } catch (error) {
      return String(isoString).slice(11, 16);
    }
  }

  function navigationModeLabel(mode) {
    return {
      WALK: "步行", BIKE: "骑行", BUS: "公交", METRO: "地铁", SUBWAY: "地铁",
      TRAM: "有轨电车", RAIL: "铁路", REGIONAL_RAIL: "城际铁路", HIGHSPEED_RAIL: "高铁",
      FERRY: "轮渡", TAXI: "打车", CAR: "驾车"
    }[mode] || String(mode || "交通").replaceAll("_", " ");
  }

  async function fetchNavigationPlan(segment) {
    const fromLat = Number(segment.fromLat);
    const fromLng = Number(segment.fromLng);
    const toLat = Number(segment.toLat);
    const toLng = Number(segment.toLng);
    if (![fromLat, fromLng, toLat, toLng].every(Number.isFinite)) throw new Error("始末地点缺少坐标");
    const cacheKey = `${fromLat.toFixed(5)},${fromLng.toFixed(5)}|${toLat.toFixed(5)},${toLng.toFixed(5)}|${new Date().toISOString().slice(0,13)}`;
    if (navigationPlanCache[cacheKey]) return navigationPlanCache[cacheKey];
    const endpoint = "https://api.transitous.org/api/v1/plan";
    const params = new URLSearchParams({
      fromPlace: `${fromLat},${fromLng}`,
      toPlace: `${toLat},${toLng}`,
      time: new Date().toISOString(),
      numItineraries: "3"
    });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(`${endpoint}?${params.toString()}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const itinerary = data.itineraries?.[0];
      if (!itinerary?.legs?.length) throw new Error("No transit itinerary");
      const legs = itinerary.legs.map((leg) => ({
        mode: leg.mode || "WALK",
        label: navigationModeLabel(leg.mode),
        routeShortName: leg.routeShortName || "",
        routeLongName: leg.routeLongName || "",
        headsign: leg.headsign || "",
        fromName: leg.from?.name === "START" ? segment.from : leg.from?.name || "",
        toName: leg.to?.name === "END" ? segment.to : leg.to?.name || "",
        startTime: formatIsoClock(leg.startTime, segment.fromTimezone),
        endTime: formatIsoClock(leg.endTime, segment.toTimezone),
        durationMinutes: Math.max(1, Math.round(Number(leg.duration || 0) / 60)),
        distanceMeters: Number(leg.distance || 0)
      }));
      const result = {
        durationMinutes: Number(itinerary.duration || 0) / 60,
        legs,
        transfers: Number(itinerary.transfers || 0),
        source: "Transitous 公共交通导航"
      };
      navigationPlanCache[cacheKey] = result;
      return result;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function navigationLegsHtml(legs) {
    if (!legs?.length) return "";
    return `<details class="navigation-route-details"><summary>查看换乘路线 · ${legs.length} 段</summary><ol>${legs.map((leg) => `<li><b>${escapeHtml(leg.label)}</b>${leg.routeShortName ? ` ${escapeHtml(leg.routeShortName)}` : ""}${leg.headsign ? ` · ${escapeHtml(leg.headsign)} 方向` : ""}<span>${escapeHtml(leg.fromName || "")}${leg.fromName && leg.toName ? " → " : ""}${escapeHtml(leg.toName || "")}</span>${leg.startTime || leg.endTime ? `<small>${escapeHtml(leg.startTime || "")}${leg.endTime ? `–${escapeHtml(leg.endTime)}` : ""}</small>` : ""}</li>`).join("")}</ol></details>`;
  }

  function localFareFallback(currency) {
    return { CNY:3, JPY:200, KRW:1500, RUB:70, USD:2.5, EUR:2.5, GBP:2.8, AUD:3.5, NZD:3.5, CAD:3, SGD:1.5, THB:30, AED:6, INR:30 }[currency] || 2.5;
  }

  function calculateLocalPrice(mode, distanceKm, durationMinutes, city, currency) {
    if (mode === "walk") return 0;
    if (mode === "bus" || mode === "metro") {
      const fares = CITY_TRANSIT_FARES[city];
      const base = fares?.[mode] ?? localFareFallback(currency);
      return base * Math.max(1, Math.ceil(distanceKm / 18));
    }
    const rate = DEFAULT_TAXI_RATES[currency] || DEFAULT_TAXI_RATES.USD;
    const taxi = rate.base + distanceKm * rate.perKm + durationMinutes * rate.perMin;
    const value = mode === "drive" ? taxi * 0.55 : taxi;
    if (["JPY", "KRW", "IDR", "VND"].includes(currency)) return Math.round(value / 10) * 10;
    if (["CNY", "RUB", "INR", "THB"].includes(currency)) return Math.round(value);
    return Math.round(value * 10) / 10;
  }

  function formatLocalMoney(value, currency) {
    const fractionDigits = ["JPY", "KRW", "IDR", "VND", "CLP"].includes(currency) ? 0 : 2;
    try {
      return new Intl.NumberFormat("zh-CN", { style: "currency", currency, maximumFractionDigits: fractionDigits, minimumFractionDigits: 0 }).format(value || 0);
    } catch (error) {
      return `${currency} ${Number(value || 0).toFixed(fractionDigits)}`;
    }
  }

  async function getCnyExchangeRate(currency) {
    const code = normalizeCurrency(currency);
    if (code === "CNY") return { rate: 1, date: todayString(), source: "固定汇率" };
    const date = todayString();
    const key = `mtm-exchange:${code}:${date}`;
    if (exchangeRateCache[key]) return exchangeRateCache[key];
    try {
      const cached = localStorage.getItem(key);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.rate) {
          exchangeRateCache[key] = parsed;
          return parsed;
        }
      }
    } catch (error) {
      // Ignore malformed local cache.
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(`https://open.er-api.com/v6/latest/${code}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const rate = Number(data.rates?.CNY);
      if (!Number.isFinite(rate) || rate <= 0) throw new Error("CNY rate unavailable");
      const result = { rate, date: date, source: "ExchangeRate-API" };
      exchangeRateCache[key] = result;
      try { localStorage.setItem(key, JSON.stringify(result)); } catch (error) { /* Cache is optional. */ }
      return result;
    } catch (error) {
      const fallback = fallbackCnyRate(code);
      const result = { rate: fallback, date, source: fallback > 0 ? "离线参考汇率" : "汇率待同步" };
      exchangeRateCache[key] = result;
      return result;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function convertToCny(amount, currency) {
    const code = normalizeCurrency(currency);
    const value = Math.max(0, parseNumber(amount, 0));
    if (!value) return { cny: 0, rate: code === "CNY" ? 1 : fallbackCnyRate(code), date: todayString(), source: "无金额" };
    const fallback = fallbackCnyRate(code) || 1;
    const liveRequest = getCnyExchangeRate(code);
    const fallbackResult = { rate: fallback, date: todayString(), source: "离线参考汇率" };
    const exchange = code === "CNY"
      ? { rate: 1, date: todayString(), source: "固定汇率" }
      : await Promise.race([
          liveRequest,
          new Promise((resolve) => window.setTimeout(() => resolve(fallbackResult), 900))
        ]);
    const rate = Number(exchange.rate || 0);
    return {
      cny: rate > 0 ? Math.round(value * rate * 100) / 100 : 0,
      rate,
      date: exchange.date || todayString(),
      source: exchange.source || ""
    };
  }

  function scheduleLocalTransportCalculation(row) {
    window.clearTimeout(row._routeTimer);
    if (!isLocalTransportMode(row.querySelector('[data-segment="mode"]')?.value || "")) return;
    const get = (key) => row.querySelector(`[data-segment="${key}"]`)?.value || "";
    const routeKey = [get("mode"), get("fromLat"), get("fromLng"), get("toLat"), get("toLng")].join("|");
    if (row.dataset.autoReady === "1" && row.dataset.autoKey === routeKey) return;
    row.dataset.autoKey = routeKey;
    row.dataset.autoReady = "";
    const resultNode = row.querySelector("[data-transport-time]");
    if (!get("fromLat") || !get("fromLng") || !get("toLat") || !get("toLng")) {
      if (resultNode) resultNode.textContent = "请先选择起点和终点，地图会自动计算时间与价格";
      return;
    }
    if (resultNode) resultNode.textContent = "正在通过地图路网计算时间与当地费用…";
    row._routeTimer = window.setTimeout(() => calculateLocalTransportForRow(row), 160);
  }

  async function calculateLocalTransportForRow(row) {
    if (!row || !isLocalTransportMode(row.querySelector('[data-segment="mode"]')?.value || "")) return;
    const get = (key) => row.querySelector(`[data-segment="${key}"]`)?.value || "";
    const mode = get("mode");
    const segment = {
      fromLat: get("fromLat"), fromLng: get("fromLng"), toLat: get("toLat"), toLng: get("toLng"),
      fromTimezone: get("fromTimezone"), toTimezone: get("toTimezone"),
      fromCity: get("fromCity"), fromCurrency: get("fromCurrency")
    };
    const resultNode = row.querySelector("[data-transport-time]");
    const token = uid("route");
    row.dataset.routeToken = token;
    try {
      const currency = segment.fromCurrency || "USD";
      const exchangePromise = getCnyExchangeRate(currency);
      let metrics;
      let navigationLegs = [];
      let rawMinutes = 0;
      if (mode === "navigation") {
        try {
          const navigation = await fetchNavigationPlan(segment);
          navigationLegs = navigation.legs;
          rawMinutes = navigation.durationMinutes;
          metrics = {
            distanceKm: navigationLegs.reduce((sum, leg) => sum + Number(leg.distanceMeters || 0), 0) / 1000,
            source: navigation.source
          };
        } catch (navigationError) {
          metrics = await fetchRouteMetrics(segment, "bus");
          rawMinutes = metrics.distanceKm / 18 * 60 + 8;
          metrics.source = `${metrics.source}（暂无实时公交换乘）`;
        }
      } else {
        metrics = await fetchRouteMetrics(segment, mode);
        rawMinutes = metrics.routeMinutes;
        if (mode === "bus" || mode === "metro") rawMinutes = metrics.distanceKm / (mode === "metro" ? 32 : 18) * 60 + 8;
      }
      if (row.dataset.routeToken !== token || !row.isConnected) return;
      const durationMinutes = roundUpToFive(rawMinutes);
      const startTime = currentTimeInZone(segment.fromTimezone);
      const endTime = addMinutesToClock(startTime, durationMinutes);
      let localPrice;
      if (mode === "navigation") {
        const transitLegs = navigationLegs.filter((leg) => !["WALK", "BIKE"].includes(leg.mode));
        const fares = CITY_TRANSIT_FARES[segment.fromCity];
        const fare = fares?.metro ?? localFareFallback(currency);
        localPrice = transitLegs.length ? fare * Math.max(1, transitLegs.length) : (metrics.distanceKm > 2.5 ? fare : 0);
      } else {
        localPrice = calculateLocalPrice(mode, metrics.distanceKm, durationMinutes, segment.fromCity, currency);
      }
      const exchange = await exchangePromise;
      if (row.dataset.routeToken !== token || !row.isConnected) return;
      const cnyPrice = Math.round(localPrice * exchange.rate * 100) / 100;
      row.dataset.autoReady = "1";
      row.dataset.startTime = startTime;
      row.dataset.endTime = endTime;
      row.dataset.durationMinutes = String(durationMinutes);
      row.dataset.timezoneDiffMinutes = "0";
      row.dataset.localCurrency = currency;
      row.dataset.localPrice = String(localPrice);
      row.dataset.cnyPrice = String(cnyPrice);
      row.dataset.exchangeRate = String(exchange.rate);
      row.dataset.exchangeRateDate = exchange.date;
      row.dataset.routeDistanceKm = metrics.distanceKm.toFixed(1);
      row.dataset.calculationSource = metrics.source;
      row._navigationLegs = navigationLegs;
      if (resultNode) {
        resultNode.innerHTML = `<strong>${TRANSPORT_MODES[mode]} · 约 ${durationMinutes} 分钟</strong><span>${startTime}–${endTime} 当地 · ${metrics.distanceKm.toFixed(1)} km · ${formatLocalMoney(localPrice, currency)} ≈ ¥${cnyPrice.toFixed(2)} · 汇率 ${exchange.rate.toFixed(4)}（${exchange.source}）</span>${navigationLegsHtml(navigationLegs)}`;
      }
    } catch (error) {
      if (row.dataset.routeToken !== token || !row.isConnected) return;
      row.dataset.autoReady = "";
      if (resultNode) resultNode.textContent = "暂时无法计算，请确认始末地点后重试";
    }
  }

  function updateTransportModeFields(row) {
    if (!row) return;
    const form = row.closest('form[data-form="item"]');
    const formType = form?.querySelector('input[name="type"]:checked')?.value;
    if (formType !== "transport") {
      row.querySelectorAll("input, select, button").forEach((control) => { control.disabled = true; });
      return;
    }
    row.querySelectorAll("input, select, button").forEach((control) => { control.disabled = false; });
    const mode = row.querySelector('[data-segment="mode"]')?.value || "other";
    const local = isLocalTransportMode(mode);
    const endpointFilter = mode === "plane" ? "airport" : ["train", "highspeed", "longbus"].includes(mode) ? "station" : "";
    row.querySelector('[data-segment="from"]')?.setAttribute("data-place-filter", endpointFilter);
    row.querySelector('[data-segment="to"]')?.setAttribute("data-place-filter", endpointFilter);
    row.classList.toggle("local-mode", local);
    row.querySelectorAll("[data-time-field]").forEach((field) => {
      field.classList.toggle("hidden", local);
      const input = field.querySelector("input");
      if (input) {
        input.disabled = local;
        input.required = !local && input.dataset.segment === "startTime";
      }
    });
    const costField = row.querySelector("[data-cost-field]");
    costField?.classList.toggle("hidden", local);
    const costInput = costField?.querySelector("input");
    if (costInput) costInput.disabled = local;
    if (local) {
      scheduleLocalTransportCalculation(row);
    } else {
      row.dataset.autoReady = "";
      updateTransportTimeSummary(row);
    }
  }

  function formatDate(dateString, options = {}) {
    if (!dateString) return "";
    const date = new Date(`${dateString}T12:00:00`);
    if (Number.isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("zh-CN", {
      month: "short",
      day: "numeric",
      ...options
    }).format(date);
  }

  function formatFullDate(dateString) {
    if (!dateString) return "";
    const date = new Date(`${dateString}T12:00:00`);
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "short"
    }).format(date);
  }

  function formatRange(start, end) {
    if (!start || !end) return "日期待定";
    const startDate = new Date(`${start}T12:00:00`);
    const endDate = new Date(`${end}T12:00:00`);
    const sameYear = startDate.getFullYear() === endDate.getFullYear();
    const left = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" }).format(startDate).replaceAll("/", ".");
    const right = new Intl.DateTimeFormat("zh-CN", sameYear ? { month: "2-digit", day: "2-digit" } : { year: "numeric", month: "2-digit", day: "2-digit" }).format(endDate).replaceAll("/", ".");
    return `${left} — ${right}`;
  }

  function calendarDays(start, end) {
    const difference = Date.parse(end) - Date.parse(start);
    return Number.isFinite(difference) && difference >= 0 ? Math.floor(difference / 86400000) + 1 : 0;
  }

  function tripDays(project) {
    return calendarDays(project.startDate, project.endDate) || new Set(project.days.map(day => day.date)).size;
  }

  function tripDayLabel(project, day) {
    const number = calendarDays(project.startDate, day.date);
    return number ? String(number).padStart(2, "0") : formatDate(day.date);
  }

  function dateRange(start, end) {
    if (!start || !end) return [];
    const dates = [];
    const cursor = new Date(`${start}T12:00:00`);
    const finish = new Date(`${end}T12:00:00`);
    if (Number.isNaN(cursor.getTime()) || Number.isNaN(finish.getTime()) || cursor > finish) return [];
    while (cursor <= finish && dates.length < 366) {
      dates.push(cursor.toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }
    return dates;
  }

  function weekday(dateString) {
    return new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(new Date(`${dateString}T12:00:00`));
  }

  function dayNumber(dateString) {
    return new Intl.DateTimeFormat("zh-CN", { day: "2-digit" }).format(new Date(`${dateString}T12:00:00`));
  }

  function monthShort(dateString) {
    return new Intl.DateTimeFormat("zh-CN", { month: "short" }).format(new Date(`${dateString}T12:00:00`));
  }

  function todayString() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
  }

  function addDays(dateString, days) {
    const date = new Date(`${dateString}T12:00:00`);
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function itemIsDone(item) {
    return item.status === "done";
  }

  function itemActualCost(item) {
    return Number(item.actualCost) > 0 ? Number(item.actualCost) : Number(item.plannedCost || 0);
  }

  function itemChanged(item) {
    return item.status === "changed" ||
      (item.actualDuration && Number(item.actualDuration) !== Number(item.plannedDuration)) ||
      (Number(item.actualCost) > 0 && Number(item.actualCost) !== Number(item.plannedCost));
  }

  function costCnyAmount(amount, currency, storedCny = null, storedRate = null) {
    const value = Math.max(0, Number(amount || 0));
    if (!value) return 0;
    if (Number.isFinite(Number(storedCny)) && Number(storedCny) > 0) return Number(storedCny);
    const code = normalizeCurrency(currency);
    if (code === "CNY") return value;
    const rate = Number(storedRate) > 0 ? Number(storedRate) : fallbackCnyRate(code);
    return rate > 0 ? Math.round(value * rate * 100) / 100 : 0;
  }

  function segmentCostPart(segment, project) {
    const local = Boolean(segment.autoCalculated) || (Number(segment.localPrice) > 0 && segment.localCurrency);
    const currency = normalizeCurrency(local ? segment.localCurrency : (segment.costCurrency || project.currency || "CNY"));
    const amount = local ? Number(segment.localPrice || 0) : Number(segment.costOriginal ?? segment.costCny ?? 0);
    const cny = costCnyAmount(amount, currency, segment.costCny, segment.exchangeRate);
    return {
      currency,
      amount,
      cny,
      actualAmount: amount,
      actualCny: cny,
      rate: Number(segment.exchangeRate || 0) || (currency === "CNY" ? 1 : fallbackCnyRate(currency)),
      date: segment.exchangeRateDate || "",
      source: segment.calculationSource || ""
    };
  }

  function itemCostParts(item, project) {
    if (item.type === "transport" && Array.isArray(item.transportSegments) && item.transportSegments.length) {
      return item.transportSegments.map((segment) => segmentCostPart(segment, project)).filter((part) => part.amount > 0 || part.cny > 0);
    }
    const currency = normalizeCurrency(item.plannedCurrency || item.currency || project.currency || "CNY");
    const plannedAmount = Math.max(0, Number(item.plannedCost || 0));
    const actualAmount = Number(item.actualCost) > 0 ? Number(item.actualCost) : plannedAmount;
    const plannedCny = costCnyAmount(plannedAmount, currency, item.plannedCostCny, item.exchangeRate);
    const actualCny = Number(item.actualCost) > 0
      ? costCnyAmount(actualAmount, currency, item.actualCostCny || item.plannedCostCny, item.exchangeRate)
      : plannedCny;
    if (!plannedAmount && !actualAmount && !plannedCny && !actualCny) return [];
    return [{
      currency,
      amount: plannedAmount,
      cny: plannedCny,
      actualAmount,
      actualCny,
      rate: Number(item.exchangeRate || 0) || (currency === "CNY" ? 1 : fallbackCnyRate(currency)),
      date: item.exchangeRateDate || "",
      source: item.exchangeSource || ""
    }];
  }

  function formatCostParts(parts, useActual = false) {
    if (!parts?.length) return "—";
    return parts.map((part) => {
      const amount = useActual ? part.actualAmount : part.amount;
      const cny = useActual ? part.actualCny : part.cny;
      const original = formatMoney(amount, part.currency);
      if (part.currency === "CNY") return original;
      return `${original} ≈ ${formatMoney(cny, "CNY")}`;
    }).join(" + ");
  }

  function cityAccommodationItems(project) {
    return (project.cities || []).filter((city) => city.accommodation).map((city) => ({
      id: `city-stay-${city.id}`,
      type: "stay",
      title: city.accommodation.hotelName,
      location: city.accommodation.address,
      lat: city.accommodation.lat,
      lng: city.accommodation.lng,
      plannedCost: Number(city.accommodation.plannedCost || 0),
      plannedCurrency: city.accommodation.currency || project.currency || "CNY",
      plannedCostCny: city.accommodation.plannedCostCny,
      exchangeRate: city.accommodation.exchangeRate,
      exchangeRateDate: city.accommodation.exchangeRateDate,
      exchangeSource: city.accommodation.exchangeSource,
      actualCost: 0,
      checkInDate: city.accommodation.checkInDate,
      checkOutDate: city.accommodation.checkOutDate,
      stayCity: city.name,
      cityId: city.id,
      country: city.country || "",
      bookingInfo: city.accommodation.bookingInfo,
      notes: city.accommodation.notes,
      isCityAccommodation: true
    }));
  }

  function projectCosts(project) {
    const rawItems = [...project.days.flatMap((day) => day.items || []), ...cityAccommodationItems(project)];
    const byCurrency = {};
    let planned = 0;
    let actual = 0;
    const items = rawItems.map((item) => {
      const costParts = itemCostParts(item, project);
      const plannedCostCny = costParts.reduce((sum, part) => sum + Number(part.cny || 0), 0);
      const actualCostCny = costParts.reduce((sum, part) => sum + Number(part.actualCny || 0), 0);
      costParts.forEach((part) => {
        if (!byCurrency[part.currency]) {
          byCurrency[part.currency] = { currency: part.currency, planned: 0, actual: 0, plannedCny: 0, actualCny: 0, rate: part.rate, date: part.date };
        }
        const bucket = byCurrency[part.currency];
        bucket.planned += Number(part.amount || 0);
        bucket.actual += Number(part.actualAmount || 0);
        bucket.plannedCny += Number(part.cny || 0);
        bucket.actualCny += Number(part.actualCny || 0);
        if (part.rate) bucket.rate = part.rate;
        if (part.date) bucket.date = part.date;
      });
      planned += plannedCostCny;
      actual += actualCostCny;
      return { ...item, costParts, plannedCostCny, actualCostCny };
    });
    return { planned, actual, byCurrency, items };
  }

  function categoryCosts(project) {
    const totals = Object.fromEntries(Object.keys(CATEGORY_META).map((key) => [key, 0]));
    projectCosts(project).items.forEach((item) => {
      const category = TYPE_META[item.type] ? item.type : "other";
      totals[category] += Number(item.actualCostCny || item.plannedCostCny || 0);
    });
    return totals;
  }

  function tripStatusMeta(status) {
    const map = {
      planning: { label: "计划中", type: "规划中的旅程" },
      live: { label: "旅行进行中", type: "正在发生的故事" },
      memory: { label: "回忆已生成", type: "已经完成的旅程" }
    };
    return map[status] || map.planning;
  }

  function seedState() {
    const russiaDays = [
      {
        id: "ru-day-1",
        date: "2026-01-24",
        city: "莫斯科",
        title: "抵达莫斯科，住进城市中心",
        summary: "从浦东出发，穿过漫长的云层，在冬日傍晚抵达莫斯科。第一次呼吸到零下八度的空气，旅程正式开始。",
        weather: { icon: "❄", temp: "-8°", desc: "小雪 · 体感 -13°" },
        items: [
          { id: "ru-1-1", time: "10:20", type: "transport", title: "上海浦东 → 莫斯科 SVO", location: "Sheremetyevo International Airport", notes: "俄罗斯航空 SU209，提前 3 小时抵达值机；靠窗座位已选。", plannedDuration: 660, actualDuration: 620, plannedCost: 6800, actualCost: 6800, status: "done", lat: 55.9726, lng: 37.4146 },
          { id: "ru-1-2", time: "18:20", type: "transport", title: "机场 → 市中心酒店", location: "SVO Terminal D → Hotel Metropol", notes: "原计划预留 2 小时，实际出关与行李都很顺利。Yandex Go 约 80 分钟抵达。", plannedDuration: 120, actualDuration: 80, plannedCost: 450, actualCost: 380, status: "changed", lat: 55.7577, lng: 37.6216 },
          { id: "ru-1-3", time: "20:10", type: "stay", title: "入住 Metropol 酒店", location: "Teatralny Proyezd, 2, Moscow", notes: "办理入住、寄存行李，前台可帮忙预约后续餐厅。", plannedDuration: 30, actualDuration: 25, plannedCost: 4800, actualCost: 4800, status: "done", lat: 55.7577, lng: 37.6216 },
          { id: "ru-1-4", time: "21:00", type: "food", title: "酒店附近暖胃晚餐", location: "Кафе Пушкинъ", notes: "临时改去普希金咖啡馆，红菜汤和蜂蜜蛋糕很值得。", plannedDuration: 90, actualDuration: 100, plannedCost: 900, actualCost: 1100, status: "changed", lat: 55.7648, lng: 37.6049 }
        ]
      },
      {
        id: "ru-day-2",
        date: "2026-01-25",
        city: "莫斯科",
        title: "红场、克里姆林宫与旧城清晨",
        summary: "踩着薄雪走过红场，在 GUM 吃早餐，下午钻进克里姆林宫的城墙与教堂之间。",
        weather: { icon: "☀", temp: "-6°", desc: "晴间多云 · 风大" },
        items: [
          { id: "ru-2-1", time: "09:00", type: "sight", title: "红场晨间散步", location: "Red Square, Moscow", notes: "清晨游客最少，圣瓦西里大教堂正门适合拍照。", openingHours: "红场全天开放", plannedDuration: 60, actualDuration: 75, plannedCost: 0, actualCost: 0, status: "done", lat: 55.7539, lng: 37.6208 },
          { id: "ru-2-2", time: "10:30", type: "food", title: "GUM 百货早餐", location: "GUM, Red Square", notes: "一楼食品馆，试试 Syrniki 和热红茶。", plannedDuration: 60, actualDuration: 55, plannedCost: 450, actualCost: 520, status: "done", lat: 55.7547, lng: 37.6215 },
          { id: "ru-2-3", time: "13:00", type: "sight", title: "克里姆林宫 & 武器库", location: "Moscow Kremlin", notes: "电子票已保存到手机；武器库需按预约场次入场。", openingHours: "10:00–17:00 · 周四闭馆", plannedDuration: 210, actualDuration: 240, plannedCost: 1400, actualCost: 1400, status: "done", lat: 55.752, lng: 37.6175 },
          { id: "ru-2-4", time: "18:30", type: "food", title: "剧院广场晚餐", location: "Театральная площадь", notes: "提前预订靠窗位，饭后步行回酒店。", plannedDuration: 90, actualDuration: 90, plannedCost: 1100, actualCost: 1250, status: "done", lat: 55.7601, lng: 37.6186 }
        ]
      },
      {
        id: "ru-day-3",
        date: "2026-01-26",
        city: "莫斯科",
        title: "地下宫殿、艺术与阿尔巴特街",
        summary: "把一整天交给莫斯科的地铁站、画廊和旧街道，晚上用一顿慢晚餐收尾。",
        weather: { icon: "☁", temp: "-4°", desc: "阴天 · 午后小雪" },
        items: [
          { id: "ru-3-1", time: "09:30", type: "sight", title: "莫斯科地铁巡游", location: "Komsomolskaya Station", notes: "从共青团站开始，依次看马雅可夫斯基、革命广场和基辅站。", plannedDuration: 120, actualDuration: 145, plannedCost: 120, actualCost: 120, status: "done", lat: 55.7757, lng: 37.6556 },
          { id: "ru-3-2", time: "12:30", type: "sight", title: "特列季亚科夫画廊", location: "Tretyakov Gallery", notes: "重点看俄罗斯巡回画派，预留至少 3 小时。", plannedDuration: 180, actualDuration: 180, plannedCost: 1000, actualCost: 1000, status: "done", lat: 55.7415, lng: 37.6208 },
          { id: "ru-3-3", time: "16:30", type: "shopping", title: "阿尔巴特街散步", location: "Arbat Street", notes: "买冰箱贴和手绘明信片；注意避开高价纪念品店。", plannedDuration: 100, actualDuration: 90, plannedCost: 380, actualCost: 420, status: "done", lat: 55.7494, lng: 37.5931 },
          { id: "ru-3-4", time: "19:00", type: "food", title: "白兔餐厅晚餐", location: "White Rabbit Restaurant", notes: "16 楼露台夜景，提前 2 周预约。", plannedDuration: 100, actualDuration: 115, plannedCost: 1600, actualCost: 1750, status: "done", lat: 55.7474, lng: 37.5791 }
        ]
      },
      {
        id: "ru-day-4",
        date: "2026-01-27",
        city: "莫斯科 → 圣彼得堡",
        title: "坐上 Sapsan，去北方的水城",
        summary: "上午告别莫斯科，中午搭上高速列车。四个小时后，窗外的城市变成了运河与巴洛克立面。",
        weather: { icon: "❄", temp: "-9°", desc: "沿途小雪" },
        items: [
          { id: "ru-4-1", time: "08:30", type: "transport", title: "酒店 → 列宁格勒站", location: "Leningradsky Railway Station", notes: "早高峰预留 45 分钟。", plannedDuration: 45, actualDuration: 50, plannedCost: 180, actualCost: 220, status: "done", lat: 55.7761, lng: 37.6558 },
          { id: "ru-4-2", time: "09:30", type: "transport", title: "Sapsan 高速列车", location: "Moscow → Saint Petersburg", notes: "车票已出票，座位 7C / 7D；车上有餐车。", plannedDuration: 240, actualDuration: 225, plannedCost: 900, actualCost: 900, status: "done", lat: 59.9311, lng: 30.3609 },
          { id: "ru-4-3", time: "15:30", type: "stay", title: "入住涅瓦大街酒店", location: "Nevsky Prospekt, Saint Petersburg", notes: "选择河景房，步行可达冬宫。", plannedDuration: 30, actualDuration: 35, plannedCost: 3200, actualCost: 3200, status: "done", lat: 59.9343, lng: 30.3351 },
          { id: "ru-4-4", time: "18:00", type: "sight", title: "涅瓦大街蓝调时刻", location: "Nevsky Prospekt", notes: "从喀山大教堂一路散步到滴血救世主教堂。", plannedDuration: 120, actualDuration: 130, plannedCost: 0, actualCost: 0, status: "done", lat: 59.9401, lng: 30.329 }
        ]
      },
      {
        id: "ru-day-5",
        date: "2026-01-28",
        city: "圣彼得堡",
        title: "在冬宫看一整天艺术",
        summary: "从冬宫的孔雀石厅走到伦勃朗展厅，下午在运河边喝热咖啡，让时间慢下来。",
        weather: { icon: "☁", temp: "-7°", desc: "多云 · 适合室内" },
        items: [
          { id: "ru-5-1", time: "09:30", type: "sight", title: "冬宫博物馆", location: "State Hermitage Museum", notes: "已购电子票；重点路线：约旦阶梯 → 孔雀石厅 → 伦勃朗 → 印象派。", openingHours: "周二、周四至周日 11:00–18:00", plannedDuration: 300, actualDuration: 330, plannedCost: 1800, actualCost: 1800, status: "done", lat: 59.9398, lng: 30.3145 },
          { id: "ru-5-2", time: "15:30", type: "food", title: "冬宫旁午晚餐", location: "Большая Морская улица", notes: "临时找到一家格鲁吉亚菜，奶酪饼很好吃。", plannedDuration: 75, actualDuration: 85, plannedCost: 700, actualCost: 860, status: "changed", lat: 59.9354, lng: 30.3123 },
          { id: "ru-5-3", time: "17:30", type: "sight", title: "滴血救世主教堂", location: "Church of the Savior on Spilled Blood", notes: "外观在马赛克立面下非常惊艳，内部控制人流。", plannedDuration: 90, actualDuration: 80, plannedCost: 300, actualCost: 300, status: "done", lat: 59.94, lng: 30.3298 }
        ]
      },
      {
        id: "ru-day-6",
        date: "2026-01-29",
        city: "圣彼得堡",
        title: "乘船去彼得霍夫，看冬日芬兰湾",
        summary: "冬季喷泉关闭，但芬兰湾的冷风、金色宫殿和空旷花园，是另一种安静的美。",
        weather: { icon: "☀", temp: "-11°", desc: "晴冷 · 海风强" },
        items: [
          { id: "ru-6-1", time: "09:00", type: "transport", title: "冬宫码头 → 彼得霍夫", location: "Palace Pier, Saint Petersburg", notes: "冬季船班减少，出发前再次确认。", plannedDuration: 60, actualDuration: 45, plannedCost: 600, actualCost: 600, status: "done", lat: 59.8858, lng: 29.9086 },
          { id: "ru-6-2", time: "10:30", type: "sight", title: "彼得霍夫宫 & 花园", location: "Peterhof Palace", notes: "宫殿内部按场次参观；花园自由散步。", plannedDuration: 180, actualDuration: 170, plannedCost: 1200, actualCost: 1200, status: "done", lat: 59.8858, lng: 29.9095 },
          { id: "ru-6-3", time: "15:00", type: "transport", title: "返回圣彼得堡市区", location: "Peterhof → Saint Petersburg", notes: "返程改乘出租车，节省约 20 分钟。", plannedDuration: 60, actualDuration: 40, plannedCost: 450, actualCost: 520, status: "changed", lat: 59.9343, lng: 30.3351 },
          { id: "ru-6-4", time: "18:30", type: "food", title: "运河边俄式晚餐", location: "Moyka River Embankment", notes: "靠窗座位，点热红酒和烤鱼。", plannedDuration: 90, actualDuration: 95, plannedCost: 1200, actualCost: 1280, status: "done", lat: 59.9323, lng: 30.3208 }
        ]
      },
      {
        id: "ru-day-7",
        date: "2026-01-30",
        city: "圣彼得堡",
        title: "在圣彼得堡留一天空白",
        summary: "没有硬性打卡任务的一天。睡到自然醒，逛书店、买纪念品，坐船看运河。",
        weather: { icon: "☁", temp: "-5°", desc: "多云 · 偶尔飘雪" },
        items: [
          { id: "ru-7-1", time: "10:30", type: "sight", title: "俄罗斯国家博物馆", location: "Russian Museum", notes: "看列宾与列维坦，现场买票。", plannedDuration: 150, actualDuration: 135, plannedCost: 700, actualCost: 700, status: "done", lat: 59.9387, lng: 30.3322 },
          { id: "ru-7-2", time: "16:00", type: "sight", title: "运河冬日游船", location: "Fontanka River", notes: "临时起意，选了 1 小时封闭船。", plannedDuration: 60, actualDuration: 60, plannedCost: 500, actualCost: 600, status: "done", lat: 59.9289, lng: 30.3255 },
          { id: "ru-7-3", time: "20:00", type: "food", title: "告别晚餐", location: "Nevsky Prospekt", notes: "酒店附近的老牌餐厅，提前订位。", plannedDuration: 90, actualDuration: 110, plannedCost: 1000, actualCost: 1450, status: "changed", lat: 59.9343, lng: 30.3351 }
        ]
      },
      {
        id: "ru-day-8",
        date: "2026-01-31",
        city: "圣彼得堡 → 莫斯科",
        title: "告别水城，回到莫斯科",
        summary: "清晨最后看了一眼涅瓦河，再坐 Sapsan 返回莫斯科。下午去一只蚂蚁市场淘旧物。",
        weather: { icon: "❄", temp: "-8°", desc: "小雪" },
        items: [
          { id: "ru-8-1", time: "09:00", type: "transport", title: "Sapsan 返回莫斯科", location: "Saint Petersburg → Moscow", notes: "早餐在车站解决，车上补觉。", plannedDuration: 240, actualDuration: 230, plannedCost: 900, actualCost: 900, status: "done", lat: 55.7761, lng: 37.6558 },
          { id: "ru-8-2", time: "14:00", type: "stay", title: "入住机场线附近酒店", location: "Belorussky Station area", notes: "方便第二天赶飞机。", plannedDuration: 30, actualDuration: 30, plannedCost: 3200, actualCost: 3200, status: "done", lat: 55.7767, lng: 37.5806 },
          { id: "ru-8-3", time: "16:00", type: "shopping", title: "一只蚂蚁跳蚤市场", location: "Izmailovo Kremlin", notes: "买手作套娃与苏联时期徽章。", plannedDuration: 150, actualDuration: 180, plannedCost: 600, actualCost: 980, status: "done", lat: 55.7919, lng: 37.7498 },
          { id: "ru-8-4", time: "20:00", type: "food", title: "酒店附近简餐", location: "Tverskaya Street", notes: "早点休息，收拾行李。", plannedDuration: 60, actualDuration: 55, plannedCost: 450, actualCost: 430, status: "done", lat: 55.7649, lng: 37.6055 }
        ]
      },
      {
        id: "ru-day-9",
        date: "2026-02-01",
        city: "莫斯科 → 上海",
        title: "带着一整本回忆回家",
        summary: "清晨出发去机场，在免税店带走最后一盒巧克力。九天的冬日旅行，在云层上结束。",
        weather: { icon: "☀", temp: "-10°", desc: "晴 · 能见度良好" },
        items: [
          { id: "ru-9-1", time: "07:20", type: "transport", title: "酒店 → SVO 机场", location: "Belorussky Station → Sheremetyevo", notes: "机场快线首班车，预留 2 小时。", plannedDuration: 90, actualDuration: 70, plannedCost: 500, actualCost: 500, status: "done", lat: 55.9726, lng: 37.4146 },
          { id: "ru-9-2", time: "11:35", type: "transport", title: "莫斯科 → 上海浦东", location: "Sheremetyevo International Airport", notes: "提前完成退税与值机，登机口 A 区。", plannedDuration: 580, actualDuration: 560, plannedCost: 7200, actualCost: 7200, status: "done", lat: 55.9726, lng: 37.4146 }
        ]
      }
    ];

    const japanDays = [
      {
        id: "jp-day-1",
        date: "2027-05-02",
        city: "高松",
        title: "抵达高松，先吃一碗乌冬",
        summary: "机票与酒店待确认，先收集想去的岛屿与餐厅。",
        weather: { icon: "☀", temp: "21°", desc: "春末 · 微风" },
        items: [
          { id: "jp-1-1", time: "14:00", type: "transport", title: "上海 → 高松", location: "Takamatsu Airport", notes: "航班待定，关注春秋与全日空价格。", plannedDuration: 150, actualDuration: 0, plannedCost: 2800, actualCost: 0, status: "planned", lat: 34.2142, lng: 134.0156 },
          { id: "jp-1-2", time: "18:00", type: "food", title: "手打乌冬晚餐", location: "Takamatsu City", notes: "候选：上原屋本店、竹清。", plannedDuration: 60, actualDuration: 0, plannedCost: 180, actualCost: 0, status: "planned", lat: 34.3428, lng: 134.0466 }
        ]
      },
      {
        id: "jp-day-2",
        date: "2027-05-03",
        city: "直岛",
        title: "直岛艺术日",
        summary: "地中美术馆、Benesse House 与草间弥生南瓜。",
        weather: { icon: "☀", temp: "22°", desc: "适合骑行" },
        items: [
          { id: "jp-2-1", time: "08:30", type: "transport", title: "高松港 → 直岛", location: "Takamatsu Port", notes: "提前查轮渡时刻，尽量坐早班。", plannedDuration: 50, actualDuration: 0, plannedCost: 120, actualCost: 0, status: "planned", lat: 34.3522, lng: 134.0499 },
          { id: "jp-2-2", time: "10:00", type: "sight", title: "地中美术馆", location: "Chichu Art Museum", notes: "需要提前在线预约。", plannedDuration: 180, actualDuration: 0, plannedCost: 260, actualCost: 0, status: "planned", lat: 34.4467, lng: 133.9855 }
        ]
      },
      {
        id: "jp-day-3",
        date: "2027-05-04",
        city: "丰岛",
        title: "丰岛与海边的声音",
        summary: "丰岛美术馆、心脏音档案馆，留出时间听风。",
        weather: { icon: "☁", temp: "20°", desc: "可能小雨" },
        items: []
      },
      {
        id: "jp-day-4",
        date: "2027-05-05",
        city: "高松",
        title: "栗林公园与旧街",
        summary: "回到高松，慢慢逛庭园和商店街。",
        weather: { icon: "☀", temp: "23°", desc: "晴朗" },
        items: []
      },
      {
        id: "jp-day-5",
        date: "2027-05-06",
        city: "高松 → 上海",
        title: "带着海风回家",
        summary: "返程日，预留机场巴士时间。",
        weather: { icon: "☀", temp: "22°", desc: "晴" },
        items: []
      }
    ];

    return {
      version: APP_VERSION,
      activeProjectId: "russia-2026",
      activeDayId: "ru-day-1",
      activeTab: "itinerary",
      photoFilter: "all",
      mapProvider: "yandex",
      mapStyle: "street",
      mapLevel: "overview",
      mapCityId: null,
      mapDayId: null,
      selectedMapItemId: "ru-2-1",
      travelMode: false,
      mapAddingMarker: false,
      mapViews: {},
      collapsedCityIds: [],
      projects: [
        {
          id: "russia-2026",
          title: "俄罗斯 · 双城冬日漫游",
          destination: "莫斯科 / 圣彼得堡",
          subtitle: "9 天 8 晚 · 两个人的冬日铁路旅行",
          startDate: "2026-01-24",
          endDate: "2026-02-01",
          budget: 48000,
          currency: "CNY",
          travelers: 2,
          status: "memory",
          mapRegion: "international",
          theme: "snow",
          cover: "./assets/russia-cover.svg",
          days: russiaDays,
          changes: [
            { id: "change-1", dayId: "ru-day-1", title: "机场到酒店比计划快 40 分钟", detail: "出关只花了 25 分钟，Yandex Go 也一路顺畅。实际 80 分钟，比攻略里的 2 小时快了 40 分钟。", kind: "duration", createdAt: "2026-01-24 18:20" },
            { id: "change-2", dayId: "ru-day-1", title: "晚餐临时改去普希金咖啡馆", detail: "原定餐厅满位，酒店前台推荐了普希金咖啡馆。排队 15 分钟，体验很好。", kind: "place", createdAt: "2026-01-24 21:05" },
            { id: "change-3", dayId: "ru-day-6", title: "彼得霍夫返程改打车", detail: "冬季船班提前结束，临时改乘出租车。费用增加 70 元，但节省约 20 分钟。", kind: "transport", createdAt: "2026-01-29 15:00" }
          ],
          photos: [
            { id: "photo-1", src: "./assets/red-square.svg", caption: "红场的第一场雪", dayId: "ru-day-2", createdAt: "2026-01-25" },
            { id: "photo-2", src: "./assets/metro.svg", caption: "像宫殿一样的地下车站", dayId: "ru-day-3", createdAt: "2026-01-26" },
            { id: "photo-3", src: "./assets/petersburg.svg", caption: "涅瓦河边的蓝调时刻", dayId: "ru-day-4", createdAt: "2026-01-27" },
            { id: "photo-4", src: "./assets/hermitage.svg", caption: "在冬宫走了整整一天", dayId: "ru-day-5", createdAt: "2026-01-28" }
          ],
          createdAt: "2025-11-08"
        },
        {
          id: "japan-2027",
          title: "濑户内海跳岛计划",
          destination: "高松 / 直岛 / 丰岛",
          subtitle: "5 天 4 晚 · 艺术与海风",
          startDate: "2027-05-02",
          endDate: "2027-05-06",
          budget: 18000,
          currency: "CNY",
          travelers: 2,
          status: "planning",
          mapRegion: "international",
          theme: "ocean",
          cover: null,
          days: japanDays,
          changes: [],
          photos: [],
          createdAt: "2026-12-01"
        }
      ]
    };
  }

  function inferProjectTheme(project) {
    const context = `${project.title || ""} ${project.destination || ""}`;
    if (/沙漠|戈壁|敦煌|新疆|宁夏|摩洛哥|埃及|约旦|公路/.test(context)) return "desert";
    if (/海|岛|濑户内|冲绳|三亚|厦门|舟山|潜水|海岸/.test(context)) return "ocean";
    if (/雪|俄罗斯|莫斯科|圣彼得堡|北海道|冰岛|北欧|贝加尔|极光|冬季/.test(context)) return "snow";
    if (/城市|东京|大阪|上海|北京|香港|首尔|新加坡|纽约|巴黎|伦敦|建筑|夜景/.test(context)) return "city";
    return "forest";
  }

  function createEmptyState() {
    return {
      version: APP_VERSION,
      activeProjectId: null,
      activeDayId: null,
      activeTab: "itinerary",
      photoFilter: "all",
      mapProvider: "yandex",
      mapStyle: "street",
      mapLevel: "overview",
      mapCityId: null,
      mapDayId: null,
      selectedMapItemId: null,
      travelMode: false,
      mapAddingMarker: false,
      mapViews: {},
      collapsedCityIds: [],
      projects: []
    };
  }

  function parseDestinationCities(value) {
    return String(value || "").split(/→|->|\/|、|,|，/).map((part) => part.trim()).filter(Boolean);
  }

  function localCityCoordinates(name) {
    const normalized = normalizeSearch(name);
    const candidates = PLACES.filter((place) => normalizeSearch(place.city) === normalized && Number(place.lat) && Number(place.lng));
    const city = candidates.find((place) => place.type === "city");
    return city || candidates[0] || null;
  }

  function createCityRecord(name, country = "") {
    const local = localCityCoordinates(name);
    return {
      id: uid("city"),
      name,
      country: country || local?.country || countryForCity(name),
      lat: local?.lat || "",
      lng: local?.lng || "",
      tz: local?.tz || "",
      accommodation: null
    };
  }

  async function resolveCityRecord(name, country = "", choice = null) {
    const record = createCityRecord(name, country);
    const matches = choice ? [choice] : await searchRemotePlaces(name, "city").catch(() => []);
    const match = matches.find(place => (!country || place.country === country) &&
      (place === choice || place.exact || normalizeSearch(place.name) === normalizeSearch(name)));
    if (match) {
      Object.assign(record, {
        country: match.country, lat: match.lat, lng: match.lng, tz: match.tz,
        region: match.region || "", countryCode: match.countryCode || "",
        explicitCity: Boolean(choice || match.qualified),
        canonicalName: match.canonicalName || match.name
      });
    }
    return record;
  }

  async function destinationRecords(value, choices, existing = []) {
    const names = new Map(parseDestinationCities(value).map(name => [normalizeSearch(name), name]));
    return Promise.all([...names].map(async ([key, name]) => {
      const current = existing.find(city => normalizeSearch(city.name) === key);
      const choice = choices?.get(key);
      if (current && !choice) return current;
      const resolved = await resolveCityRecord(name, "", choice);
      return current ? {...current, ...resolved, id:current.id, accommodation:current.accommodation} : resolved;
    }));
  }

  async function updateDestination(project, value, choices, form) {
    const next = await destinationRecords(value, choices, project.cities);
    if (form && !form.isConnected) return false;
    if (!next.length) {
      toast("请填写目的地城市", "!");
      return false;
    }
    const removed = project.cities.filter(city => !next.some(entry => entry.id === city.id));
    const planned = removed.filter(city => city.accommodation || project.days.some(day => day.cityId === city.id));
    if (planned.length) {
      toast(planned.map(city => city.name).join("、") + "已有行程或住宿，请先在行程页调整这些城市", "!");
      return false;
    }
    project.cities = next;
    project.destination = value;
    for (const day of project.days) {
      const city = next.find(entry => entry.id === day.cityId);
      if (city) day.country = city.country;
    }
    if (!next.some(city => city.country === project.coverCountry)) delete project.coverCountry;
    return true;
  }

  async function ensureAllCityMetadata() {
    let changed = false;
    for (const project of state.projects) {
      for (const city of project.cities || []) {
        const inEurope = project.cities.some(entry => regionCountries[0][1].has(entry.country));
        const repair = (!city.explicitCity && inEurope && /^(维也纳|維也納|vienna|wien|巴黎|paris)$/i.test(city.name) && city.country === "美国") ||
          (city.name === "尼斯" && city.country === "南非") ||
          (city.name === "济州岛" && city.country !== "韩国");
        if (!repair && city.country && Number(city.lat) && Number(city.lng) &&
            (city.country !== "中国" || city.region !== undefined)) continue;
        const match = await resolveCityRecord(city.name, repair ? "" : city.country);
        if (!match.country || !match.lat || !match.lng) continue;
        if (repair && !match.countryCode) continue;
        if (!repair && city.country === "中国" && city.lat && city.lng) {
          city.region = match.region || "";
          city.countryCode = match.countryCode;
          changed = true;
          continue;
        }
        if (repair && project.coverCountry === city.country) delete project.coverCountry;
        Object.assign(city, {country:match.country, lat:match.lat, lng:match.lng, tz:match.tz, region:match.region, countryCode:match.countryCode, canonicalName:match.canonicalName});
        for (const day of project.days.filter(day => day.cityId === city.id)) day.country = city.country;
        changed = true;
      }
    }
    if (changed) {
      saveState();
      render();
    }
  }

  function migrateProjectCities(project) {
    if (!Array.isArray(project.cities)) project.cities = [];
    const findCity = (name) => project.cities.find((city) => normalizeSearch(city.name) === normalizeSearch(name));
    const ensureCity = (name, country = "") => {
      const existing = findCity(name);
      if (existing) {
        if (!existing.country) existing.country = country || countryForCity(name);
        return existing;
      }
      const city = createCityRecord(name, country);
      project.cities.push(city);
      return city;
    };
    parseDestinationCities(project.destination).forEach((city) => ensureCity(city));
    project.days.forEach((day) => {
      const names = splitCityNames(day.city);
      names.forEach((name) => ensureCity(name));
      if (!day.cityId && names.length === 1) day.cityId = ensureCity(names[0]).id;
    });
    project.days.forEach((day) => {
      const cityName = splitCityNames(day.city).pop() || splitCityNames(project.destination)[0] || "待定";
      const city = ensureCity(cityName);
      day.items = (day.items || []).filter((item) => {
        if (item.type !== "stay") return true;
        if (!city.accommodation) {
          city.accommodation = {
            id: item.id || uid("stay"),
            hotelName: item.title || "住宿",
            address: item.location || "",
            lat: item.lat || "",
            lng: item.lng || "",
            checkInDate: item.checkInDate || day.date,
            checkOutDate: item.checkOutDate || addDays(day.date, 1),
            plannedCost: Number(item.plannedCost || item.actualCost || 0),
            currency: item.plannedCurrency || project.currency || "CNY",
            plannedCostCny: item.plannedCostCny,
            exchangeRate: item.exchangeRate,
            exchangeRateDate: item.exchangeRateDate,
            exchangeSource: item.exchangeSource,
            bookingInfo: item.bookingInfo || "",
            notes: item.notes || ""
          };
        }
        return false;
      });
    });
    project.cities.forEach((city) => {
      if (!city.accommodation) city.accommodation = null;
    });
    return project;
  }

  function normalizeState(parsed) {
    if (!parsed || !Array.isArray(parsed.projects)) return createEmptyState();
    const normalized = {
      ...createEmptyState(),
      ...parsed,
      version: APP_VERSION,
      collapsedCityIds: Array.isArray(parsed.collapsedCityIds) ? parsed.collapsedCityIds : [],
      projects: parsed.projects
    };
    normalized.projects.forEach((project) => {
      if (!THEMES[project.theme]) project.theme = inferProjectTheme(project);
      if (!Array.isArray(project.days)) project.days = [];
      if (!Array.isArray(project.changes)) project.changes = [];
      if (!Array.isArray(project.photos)) project.photos = [];
      migrateProjectCities(project);
    });
    return normalized;
  }

  function accountCacheKey(accountId) {
    return `${STORAGE_KEY}:account:${String(accountId || "").toLowerCase()}`;
  }

  let currentUser = null;
  let state = createEmptyState();
  let remoteSaveTimer = null;
  let pendingSave = null;
  let serverSyncFailed = false;

  async function apiRequest(path, options = {}) {
    const response = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {})
      }
    });
    let payload = {};
    try {
      payload = await response.json();
    } catch (error) {
      payload = {};
    }
    if (!response.ok) {
      const apiError = new Error(payload.error || `请求失败（${response.status}）`);
      apiError.status = response.status;
      throw apiError;
    }
    return payload;
  }

  function saveState() {
    if (currentUser) {
      try {
        localStorage.setItem(accountCacheKey(currentUser.accountId), JSON.stringify(state));
      } catch (error) {
        console.warn("Local cache could not be updated:", error);
      }
      scheduleRemoteSave();
    }
    return true;
  }

  function scheduleRemoteSave() {
    if (!currentUser) return;
    window.clearTimeout(remoteSaveTimer);
    remoteSaveTimer = window.setTimeout(() => flushRemoteState(), 420);
  }

  async function flushRemoteState(keepalive = false) {
    if (!currentUser) return;
    window.clearTimeout(remoteSaveTimer);
    const account = currentUser;
    while (pendingSave) {
      await pendingSave.catch(() => {});
      if (account !== currentUser) return;
    }
    try {
      pendingSave = apiRequest("/api/state", {
        method: "PUT",
        body: JSON.stringify({ state }),
        keepalive
      });
      await pendingSave;
      if (serverSyncFailed) {
        serverSyncFailed = false;
        toast("云端数据已恢复同步", "✓");
      }
    } catch (error) {
      console.error("Server sync failed:", error);
      if (!serverSyncFailed) {
        serverSyncFailed = true;
        toast("暂时无法同步到服务器，请检查网络", "!");
      }
    } finally {
      pendingSave = null;
    }
  }

  function activeProject() {
    return state.projects.find((project) => project.id === state.activeProjectId) || state.projects[0];
  }

  function activeDay() {
    const project = activeProject();
    if (!project) return null;
    return project.days.find((day) => day.id === state.activeDayId) || project.days[0] || null;
  }

  function findDay(project, dayId) {
    return project.days.find((day) => day.id === dayId) || project.days[0];
  }

  function findItem(project, itemId) {
    for (const day of project.days) {
      const item = day.items.find((entry) => entry.id === itemId);
      if (item) return { day, item };
    }
    return null;
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function splitCityNames(cityText) {
    return String(cityText || "").split(/→|->/).map((part) => part.trim()).filter(Boolean);
  }

  function countryForCity(city) {
    const normalized = normalizeSearch(city);
    const match = PLACES.find((place) =>
      normalizeSearch(place.city) === normalized ||
      normalizeSearch(place.name) === normalized
    );
    return match?.country || "";
  }

  function buildCityGroups(project) {
    if (!Array.isArray(project.cities)) project.cities = [];
    const groups = project.cities.map((city) => ({
      key: city.id,
      id: city.id,
      city: city.name,
      country: city.country || countryForCity(city.name),
      accommodation: city.accommodation || null,
      days: [],
      transfers: []
    }));
    const ensureGroup = (name) => groups.find((entry) => normalizeSearch(entry.city) === normalizeSearch(name)) || null;
    project.days.forEach((day) => {
      const byId = groups.find((group) => group.id === day.cityId);
      if (byId) {
        byId.days.push({ day, role: "stay" });
        return;
      }
      const names = splitCityNames(day.city);
      if (names.length <= 1) {
        const group = ensureGroup(names[0] || day.city || "待定");
        if (group) group.days.push({ day, role: "stay" });
      } else {
        names.forEach((city, index) => {
          const group = ensureGroup(city);
          if (!group) return;
          const role = index === 0 ? "from" : index === names.length - 1 ? "to" : "via";
          group.days.push({ day, role });
        });
      }
    });
    project.days.forEach((day) => {
      (day.items || []).filter((item) => item.type === "transport").forEach((item) => {
        (item.transportSegments || []).forEach((segment) => {
          if (!segment.fromCity || !segment.toCity || normalizeSearch(segment.fromCity) === normalizeSearch(segment.toCity)) return;
          const fromGroup = ensureGroup(segment.fromCity);
          const toGroup = ensureGroup(segment.toCity);
          if (!fromGroup || !toGroup) return;
          const transferId = `${item.id}-${segment.startTime}-${segment.mode}`;
          if (!fromGroup.transfers.some((entry) => entry.id === `${transferId}-depart`)) {
            fromGroup.transfers.push({ id: `${transferId}-depart`, role: "depart", item, day, segment });
          }
          if (!toGroup.transfers.some((entry) => entry.id === `${transferId}-arrive`)) {
            toGroup.transfers.push({ id: `${transferId}-arrive`, role: "arrive", item, day, segment });
          }
        });
      });
    });
    groups.forEach((group) => group.days.sort((a, b) => a.day.date.localeCompare(b.day.date)));
    return groups;
  }

  const COUNTRY_MARKS = {
    "俄罗斯": { color: "#a9583f", emoji: "⛪", label: "洋葱头教堂" },
    "中国": { color: "#b44f39", emoji: "🏯", label: "东方楼阁" },
    "日本": { color: "#c05d58", emoji: "⛩️", label: "鸟居" },
    "韩国": { color: "#4f7180", emoji: "🏯", label: "传统宫门" },
    "泰国": { color: "#c28a37", emoji: "🕌", label: "泰式佛塔" },
    "新加坡": { color: "#397c83", emoji: "🏙️", label: "滨海建筑" },
    "阿联酋": { color: "#b28a4a", emoji: "🏙️", label: "现代高塔" },
    "土耳其": { color: "#39717f", emoji: "🕌", label: "圆顶清真寺" },
    "印度": { color: "#bd7e39", emoji: "🕌", label: "泰姬陵式建筑" },
    "英国": { color: "#4b6377", emoji: "🕰️", label: "钟楼" },
    "法国": { color: "#8b6c8b", emoji: "🗼", label: "铁塔" },
    "德国": { color: "#596c64", emoji: "🏛️", label: "古典城门" },
    "意大利": { color: "#a86e45", emoji: "🏛️", label: "古罗马建筑" },
    "西班牙": { color: "#b46a43", emoji: "⛪", label: "大教堂" },
    "荷兰": { color: "#4e7b79", emoji: "🌬️", label: "风车" },
    "希腊": { color: "#6f8795", emoji: "🏛️", label: "神庙" },
    "美国": { color: "#4a6c83", emoji: "🗽", label: "自由女神像" },
    "加拿大": { color: "#677e68", emoji: "🗼", label: "国家电视塔" },
    "墨西哥": { color: "#9a7248", emoji: "🛕", label: "阶梯金字塔" },
    "巴西": { color: "#4c846b", emoji: "⛪", label: "山巅雕像" },
    "澳大利亚": { color: "#426f7b", emoji: "🎭", label: "歌剧院" },
    "新西兰": { color: "#4e7a72", emoji: "🏔️", label: "雪山" },
    "埃及": { color: "#b08145", emoji: "🔺", label: "金字塔" },
    "摩洛哥": { color: "#a9663f", emoji: "🕌", label: "传统庭院" },
    "南非": { color: "#6f7d4a", emoji: "🏔️", label: "桌山" },
    "瑞士": { color: "#687f8a", emoji: "🏔️", label: "雪山" },
    "奥地利": { color: "#8a6352", emoji: "🏰", label: "宫殿" },
    "捷克": { color: "#7b6558", emoji: "🏰", label: "城堡" },
    "冰岛": { color: "#5e7d87", emoji: "⛪", label: "冰川教堂" }
  };

  function countryMarkData(country) {
    return COUNTRY_MARKS[country] || { color: "#6f7e77", emoji: "🏛️", label: "文化地标" };
  }

  const COUNTRY_CUSTOM_SVGS = {
    "俄罗斯": '<svg viewBox="0 0 64 64"><path d="M32 7c-8 9-14 16-14 27 0 7 4 12 8 15V29h12v20c4-3 8-8 8-15C46 23 40 16 32 7Z" fill="currentColor"/><path d="M28 51h8v8h-8zM26 58h12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M32 2v7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    "中国": '<svg viewBox="0 0 64 64"><path d="M8 24h48L48 15H16L8 24Zm7 8h34l-6-5H21l-6 5Zm7 8h20l-5-5H27l-5 5Zm7 8h6v10h-6z" fill="currentColor"/><path d="M4 24h56M11 32h42M18 40h28M13 56h38" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    "日本": '<svg viewBox="0 0 64 64"><path d="M8 16h48M13 23h38M18 16v40M46 16v40M14 9h36" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'
  };

  function countryMarkHtml(country) {
    const mark = countryMarkData(country);
    const custom = COUNTRY_CUSTOM_SVGS[country];
    return `<span class="country-mark" style="--country-color:${mark.color}" title="${attr(mark.label)}">${custom || escapeHtml(mark.emoji)}</span>`;
  }

  // Tile order follows each illustration sheet, left to right, top to bottom.
  const sceneSheets = [
    "paris:巴黎 jeju:济州岛 japan:日本 rome:罗马 beach:热带海岛 canal:威尼斯 alpine:瑞士 city:美国 egypt:埃及",
    "nice:尼斯 china:北京 korea:韩国 london:英国 thai:泰国 savanna:草原日落 sydney:澳大利亚 rio:巴西 istanbul:土耳其",
    "russia:俄罗斯 world:环球旅行 europe:欧洲 austria:奥地利 germany:德国 spain:西班牙 portugal:葡萄牙 netherlands:荷兰 greece:希腊 hungary:匈牙利 czech:捷克 belgium:比利时 norway:挪威 sweden:瑞典 denmark:丹麦 finland:芬兰",
    "shanghai:上海 tianjin:天津 chongqing:重庆 hebei:河北 shanxi:山西 neimenggu:内蒙古 liaoning:辽宁 jilin:吉林 heilongjiang:黑龙江 jiangsu:江苏 zhejiang:浙江 anhui:安徽 fujian:福建 jiangxi:江西 shandong:山东 henan:河南",
    "hubei:湖北 hunan:湖南 guangdong:广东 guangxi:广西 hainan:海南 sichuan:四川 guizhou:贵州 yunnan:云南 xizang:西藏 shaanxi:陕西 gansu:甘肃 qinghai:青海 ningxia:宁夏 xinjiang:新疆 hk:香港 mo:澳门",
    "tw:台湾 cn:中国 france:法国 italy:意大利 asia:亚洲 southeast:东南亚 north:北美洲 south:南美洲 africa:非洲 oceania:大洋洲 mideast:中东 india:印度 singapore:新加坡 malaysia:马来西亚 vietnam:越南 iceland:冰岛"
  ];
  const scenes = new Map();
  const byLabel = new Map();
  sceneSheets.forEach((sheet, index) => {
    const tiles = sheet.split(" ");
    const size = Math.sqrt(tiles.length);
    tiles.forEach((tile, position) => {
      const [key, label] = tile.split(":");
      scenes.set(key, {label, sheet:index + 1, size, position});
      byLabel.set(label, key);
    });
  });
  const regions = {
    europe:"AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA",
    southeast:"BN KH ID LA MY MM PH SG TH TL VN",
    mideast:"AE BH EG IL IQ IR JO KW LB OM PS QA SA SY TR YE",
    asia:"AF AM AZ BD BT CN GE HK IN JP KZ KG KP KR LK MN MO MV NP PK TJ TM TW UZ",
    north:"US CA MX CR CU DO GT HN NI PA BS BZ SV HT JM PR",
    south:"AR BO BR CL CO EC GY PE PY SR UY VE",
    oceania:"AU NZ FJ FM KI MH NR PW PG WS SB TO TV VU",
    africa:"DZ AO BJ BW BF BI CM CV CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW"
  };
  const countryNames = new Intl.DisplayNames(["zh-CN"], {type:"region"});
  const countryCodes = new Map();
  for (const code of new Set(Object.values(regions).join(" ").split(" "))) {
    countryCodes.set(countryNames.of(code), code);
  }
  const regionCountries = Object.entries(regions).map(([key, codes]) =>
    [key, new Set(codes.split(" ").map(code => countryNames.of(code)))]);
  const asia = regionCountries.find(([key]) => key === "asia")[1];
  for (const code of regions.southeast.split(" ")) asia.add(countryNames.of(code));

  function domesticScene(city) {
    const special = {HK:"hk", MO:"mo", TW:"tw"};
    if (special[city.countryCode]) return special[city.countryCode];
    if (city.country === "中国" || city.countryCode === "CN") return byLabel.get(city.region) || "cn";
    return {"中国香港":"hk", "中国澳门":"mo", "台湾":"tw", "香港":"hk", "澳门":"mo"}[city.country];
  }

  function automaticScene(project) {
    const cities = project.cities || [];
    if (!cities.length) return "world";
    const provinces = [...new Set(cities.map(domesticScene))];
    if (provinces.every(Boolean)) return provinces.length === 1 ? provinces[0] : "cn";
    const countries = [...new Set(cities.map(city => city.country).filter(Boolean))];
    if (countries.length > 1) {
      return regionCountries.find(([, names]) => countries.every(country => names.has(country)))?.[0] || "world";
    }
    const country = countries[0];
    if (cities.length === 1) {
      const name = cities[0].canonicalName || cities[0].name;
      if (country === "法国" && /^(尼斯|nice)$/i.test(name)) return "nice";
      if (country === "韩国" && /^(济州岛?|济州市|jeju( city| island)?|제주시?)$/i.test(name)) return "jeju";
      if (country === "意大利" && /^(威尼斯|venice|venezia)$/i.test(name)) return "canal";
    }
    const fallback = {
      新西兰:"alpine", 加拿大:"alpine", 尼泊尔:"alpine", 肯尼亚:"savanna", 坦桑尼亚:"savanna",
      南非:"savanna", 纳米比亚:"savanna", 阿联酋:"mideast", 马尔代夫:"beach", 菲律宾:"beach",
      印度尼西亚:"beach", 斐济:"beach", 塞舌尔:"beach"
    };
    return byLabel.get(country) || fallback[country] || regionCountries.find(([,names]) => names.has(country))?.[0] || "world";
  }

  function sceneArt(key) {
    const {sheet, size, position} = scenes.get(key) || scenes.get("world");
    const x = (position % size) * 100 / (size - 1);
    const y = Math.floor(position / size) * 100 / (size - 1);
    return `<span class="scene-art" aria-hidden="true" style="background-image:url('./assets/journal-scenes-${sheet}.png');background-size:${size * 100}%;background-position:${x}% ${y}%"></span>`;
  }

  function coverArt(keys) {
    if (keys.length === 1) return sceneArt(keys[0]);
    return `<span class="scene-collage collage-${keys.length}">${keys.map(key =>
      `<span class="scene-print">${sceneArt(key)}<b>${scenes.get(key).label}</b></span>`).join("")}</span>`;
  }

  function selectedScenes(project) {
    const keys = Array.isArray(project.scene) ? project.scene : [project.scene];
    return [...new Set(keys.filter(key => scenes.has(key)))].slice(0,4);
  }

  function renderCover(project) {
    const keys = selectedScenes(project);
    return coverArt(keys.length ? keys : [automaticScene(project)]);
  }

  function openScenePicker(project) {
    const selected = selectedScenes(project);
    const automatic = automaticScene(project);
    const domestic = new Set(["china","hk","mo","tw"]);
    const other = new Set(["paris","jeju","nice","rome","canal","beach","savanna"]);
    const groups = {"国家":[], "地区":["world", ...Object.keys(regions)], "国内":[], "城市与风景":[]};
    for (const [key, {sheet}] of scenes) {
      if (groups.地区.includes(key)) continue;
      if (domestic.has(key) || sheet === 4 || sheet === 5) groups.国内.push(key);
      else if (other.has(key)) groups.城市与风景.push(key);
      else groups.国家.push(key);
    }
    openModal(`
      ${modalHeader("选择旅行插画", "可选 1 至 4 张，按选择顺序拼贴。再次点击可取消。")}
      <div class="scene-toolbar">
        <button class="button button-soft" data-action="auto-scene">跟随目的地 · ${scenes.get(automatic).label}</button>
        <div class="scene-sample"></div>
      </div>
      <nav class="scene-tabs">${Object.keys(groups).map(label =>
        `<button data-action="scene-tab" data-group="${label}">${label}</button>`).join("")}</nav>
      <div class="modal-body scene-picker"></div>
      <div class="modal-footer"><span class="scene-count"></span>
        <button class="button button-ghost" data-action="clear-scenes">清空选择</button>
        <button class="button button-primary" data-action="save-scenes">应用封面</button>
      </div>
    `, "scene-dialog");
    const dialog = document.querySelector(".scene-dialog");
    const grid = dialog.querySelector(".scene-picker");
    function preview() {
      dialog.querySelector(".scene-sample").innerHTML = coverArt(selected.length ? selected : [automatic]);
      dialog.querySelector(".scene-count").textContent = selected.length ? `已选 ${selected.length} / 4` : "自动匹配";
      dialog.querySelector("[data-action=auto-scene]").setAttribute("aria-pressed", !selected.length);
      grid.querySelectorAll("button").forEach(button => {
        const index = selected.indexOf(button.dataset.scene);
        button.setAttribute("aria-pressed", index !== -1);
        button.dataset.order = index + 1;
      });
    }
    function showGroup(label) {
      dialog.querySelectorAll("[data-group]").forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.group === label));
      grid.innerHTML = groups[label].map(key => `<button data-action="toggle-scene" data-scene="${key}">
        <span class="scene-preview">${sceneArt(key)}</span>${scenes.get(key).label}
      </button>`).join("");
      grid.scrollTop = 0;
      preview();
    }
    dialog.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const {action, group, scene} = button.dataset;
      if (action === "scene-tab") return showGroup(group);
      if (action === "toggle-scene") {
        const index = selected.indexOf(scene);
        if (index >= 0) selected.splice(index, 1);
        else if (selected.length < 4) selected.push(scene);
        else return toast("最多可拼贴 4 张插画", "!");
      } else if (action === "auto-scene" || action === "clear-scenes") {
        selected.length = 0;
      } else if (action === "save-scenes") {
        project.scene = selected.length > 1 ? selected : selected[0] || null;
        saveState();
        closeModal();
        render();
        return;
      } else return;
      preview();
    });
    showGroup(Object.keys(groups).find(label => groups[label].includes(selected[0] || automatic)) || "国家");
  }

  function projectCoverCountry(project) {
    return project.coverCountry || project.cities?.find((city) => city.country)?.country || countryForCity(project.cities?.[0]?.name || "") || "旅行";
  }

  function projectInitial(project) {
    return (project.destination || project.title || "旅").replace(/[^\u4e00-\u9fa5A-Za-z]/g, "").slice(0, 1) || "旅";
  }

  function fallbackCover(project) {
    const palettes = [
      ["#17332f", "#d87855", "#e9b86a"],
      ["#385d61", "#9bb8ad", "#e7c491"],
      ["#574d68", "#b17c66", "#e5c79b"]
    ];
    const index = (project.title || "").length % palettes.length;
    const [a, b, c] = palettes[index];
    const label = escapeHtml(project.destination || project.title || "My Travel Map");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="620"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="1400" height="620" fill="url(#g)"/><circle cx="1070" cy="170" r="170" fill="none" stroke="rgba(255,255,255,.24)" stroke-width="2"/><circle cx="1070" cy="170" r="115" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2"/><path d="M690 520C850 330 997 290 1220 220" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-dasharray="8 10"/><text x="780" y="470" text-anchor="middle" fill="rgba(255,255,255,.72)" font-family="Georgia" font-size="76">${label}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function projectCover(project) {
    return project.cover || fallbackCover(project);
  }

  function renderProjectList() {
    const container = $("#projectList");
    if (!container) return;
    container.innerHTML = state.projects.map((project) => {
      const isActive = project.id === state.activeProjectId;
      return `
        <div class="project-row">
          <button class="project-item ${isActive ? "active" : ""}" data-action="select-project" data-project-id="${attr(project.id)}">
            <span class="project-thumb country-thumb">${countryMarkHtml(projectCoverCountry(project))}</span>
            <span class="project-copy">
              <strong>${escapeHtml(project.title)}</strong>
              <small>${escapeHtml(project.destination)} · ${tripDays(project)} 天</small>
            </span>
            <span class="project-arrow">›</span>
          </button>
          <button class="project-cover-picker" data-action="choose-project-cover" data-project-id="${attr(project.id)}" title="选择国家封面" aria-label="选择 ${attr(project.title)} 的国家封面">${icon("sparkles")}</button>
          <button class="project-delete" data-action="delete-project" data-project-id="${attr(project.id)}" title="删除这个旅行项目" aria-label="删除 ${attr(project.title)}">${icon("trash")}</button>
        </div>
      `;
    }).join("");
  }

  function currentThemeId(project = activeProject()) {
    return project && THEMES[project.theme] ? project.theme : "forest";
  }

  function applyTheme(project = activeProject()) {
    const themeId = currentThemeId(project);
    const theme = THEMES[themeId];
    document.body.dataset.theme = themeId;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.meta);
    const preview = $("#themePreview");
    if (preview) preview.innerHTML = theme.swatches.slice(0, 3).map((color) => `<i style="background:${color}"></i>`).join("");
    const label = $("#themeLabel");
    if (label) label.textContent = theme.label;
  }

  function renderTopbar() {
    const project = activeProject();
    $("#breadcrumbName").textContent = project ? project.title : "My Travel Map";
    document.body.classList.toggle("travel-mode", Boolean(state.travelMode));
    applyTheme(project);
  }

  function render() {
    if (travelMap) {
      travelMap.remove();
      travelMap = null;
    }
    renderProjectList();
    renderTopbar();
    renderMain();
  }

  function renderMain() {
    const project = activeProject();
    const main = $("#mainContent");
    if (!project) {
      main.innerHTML = `
        <div class="content-card" style="padding:48px;text-align:center">
          <div class="empty-state-icon" style="margin:0 auto 16px">${icon("compass")}</div>
          <h1 class="section-title">开始你的第一张旅行地图</h1>
          <p class="text-muted">建立一个计划，把吃住行、花费与旅途中的故事都收进同一个地方。</p>
          <button class="button button-primary" data-action="new-project" style="margin-top:18px">${icon("plus")} 新建旅行</button>
        </div>
      `;
      return;
    }

    const costs = projectCosts(project);
    const status = tripStatusMeta(project.status);
    const spots = costs.items.filter((item) => !["transport", "stay"].includes(item.type)).length;
    const photoCount = project.photos.length;
    const remaining = Math.max(0, Number(project.budget || 0) - costs.actual);
    const budgetPercent = project.budget ? Math.min(100, Math.round(costs.actual / project.budget * 100)) : 0;

    const customCover = project.cover && project.cover !== "./assets/russia-cover.svg" && !project.scene;
    main.innerHTML = `
      <section class="trip-hero rotate-in ${customCover ? "" : "journal-cover"}">
        ${customCover ? `<img class="hero-cover" src="${attr(project.cover)}" alt="">` : renderCover(project)}
        <button class="scene-switch" data-action="choose-scene">${icon("image")} 换插画</button>
        <div class="hero-grain"></div>
        <div class="hero-content">
          <div class="hero-topline">
            <span class="status-pill"><span class="status-dot"></span>${status.label}</span>
            <span class="trip-type">${escapeHtml(status.type)}</span>
          </div>
          <div class="hero-middle">
            <p class="hero-eyebrow inline-editable" data-inline-edit data-scope="project" data-id="${attr(project.id)}" data-field="destination" title="双击编辑目的地">${escapeHtml(project.destination)}</p>
            <h1 class="inline-editable" data-inline-edit data-scope="project" data-id="${attr(project.id)}" data-field="title" title="双击编辑旅行名称">${escapeHtml(project.title)}</h1>
            <div class="hero-meta">
              <span>${icon("calendar")} ${formatRange(project.startDate, project.endDate)}</span>
              <span>${icon("clock")} ${tripDays(project)} 天</span>
              <span>${icon("map")} <span class="inline-editable ${project.subtitle ? "" : "is-placeholder"}" data-inline-edit data-scope="project" data-id="${attr(project.id)}" data-field="subtitle" title="双击编辑旅行介绍">${escapeHtml(project.subtitle || "双击添加旅行介绍")}</span></span>
            </div>
          </div>
          <div class="hero-bottom">
            <button class="button button-primary" data-action="edit-project">${icon("edit")} 编辑计划</button>
            <button class="button" data-action="tab" data-tab="memory">${icon("sparkles")} 查看回忆册</button>
          </div>
        </div>
      </section>

      <section class="stats-grid">
        <article class="stat-card">
          <div class="stat-label"><span>旅行天数</span><span class="stat-icon">${icon("calendar")}</span></div>
          <div class="stat-value">${tripDays(project)}<small>天</small></div>
          <div class="stat-sub">${formatRange(project.startDate, project.endDate)}</div>
        </article>
        <article class="stat-card">
          <div class="stat-label"><span>行程地点</span><span class="stat-icon">${icon("pin")}</span></div>
          <div class="stat-value">${spots}<small>处</small></div>
          <div class="stat-sub">${buildCityGroups(project).length} 个城市 · ${costs.items.length} 条安排</div>
        </article>
        <article class="stat-card">
          <div class="stat-label"><span>旅行照片</span><span class="stat-icon">${icon("camera")}</span></div>
          <div class="stat-value">${photoCount}<small>张</small></div>
          <div class="stat-sub">${buildCityGroups(project).length} 个城市 · ${tripDays(project)} 个日期</div>
        </article>
        <article class="stat-card accent">
          <div class="stat-label"><span>预算使用</span><span class="stat-icon">${icon("wallet")}</span></div>
          <div class="stat-value">${shortMoney(costs.actual)}<small>/ ${shortMoney(project.budget)}</small></div>
          <div class="stat-sub">${budgetPercent}% 已使用 · 剩余 ${shortMoney(remaining)}</div>
        </article>
      </section>

      <nav class="view-tabs" aria-label="旅行视图">
        <button class="view-tab ${state.activeTab === "itinerary" ? "active" : ""}" data-action="tab" data-tab="itinerary">${icon("route")} 行程</button>
        <button class="view-tab ${state.activeTab === "map" ? "active" : ""}" data-action="tab" data-tab="map">${icon("sparkles")} 旅程图</button>
        <button class="view-tab ${state.activeTab === "budget" ? "active" : ""}" data-action="tab" data-tab="budget">${icon("wallet")} 花销</button>
        <button class="view-tab ${state.activeTab === "gallery" ? "active" : ""}" data-action="tab" data-tab="gallery">${icon("image")} 相册</button>
        <button class="view-tab ${state.activeTab === "memory" ? "active" : ""}" data-action="tab" data-tab="memory">${icon("sparkles")} 回忆册</button>
        <span class="view-tabs-spacer"></span>
        <span class="tab-hint">${state.travelMode ? "行中模式已开启，点击行程圆点即可完成" : "所有内容都会自动保存在本机"}</span>
      </nav>

      <div id="tabContent" class="rotate-in">
        ${renderTab(project)}
      </div>
    `;
    if (main.querySelector(".day-weather")) refreshWeather();
    if (journeyMap) { journeyMap.remove(); journeyMap = null; }
    if (state.activeTab === "map") window.setTimeout(bindPosterZoomViewer, 0);
  }

  function renderTab(project) {
    switch (state.activeTab) {
      case "map": return renderJourneyPosterView(project);
      case "budget": return renderBudgetView(project);
      case "gallery": return renderGalleryView(project);
      case "memory": return renderMemoryView(project);
      default: return renderItineraryView(project);
    }
  }

  function weatherLabel(code) {
    if (code === 0) return ["☀", "晴"];
    if (code <= 2) return ["⛅", "多云"];
    if (code === 3) return ["☁", "阴"];
    if (code <= 48) return ["🌫", "雾"];
    if ([56, 57, 66, 67].includes(code)) return ["🌧", "冻雨"];
    if (code <= 55) return ["🌦", "毛毛雨"];
    if (code <= 65) return ["🌧", "雨"];
    if (code <= 77) return ["❄", "雪"];
    if (code <= 82) return ["🌦", "阵雨"];
    if (code <= 86) return ["❄", "阵雪"];
    return ["⛈", "雷暴"];
  }

  async function refreshWeather() {
    const card = document.querySelector(".day-weather");
    if (!card || document.hidden || card.querySelector("[contenteditable=true]")) return;
    const project = activeProject();
    const day = activeDay();
    if (!day || !project) return;
    const manualTemp = day.weather?.temp && day.weather.temp !== "--°";
    const manualDesc = day.weather?.desc && day.weather.desc !== "天气待确认";
    if (manualTemp && manualDesc) return;
    const city = project.cities.find(c => c.id === day.cityId) || project.cities.find(c => c.name === day.city);
    const point = parseMapLinkCoordinates([city?.lat, city?.lng].join(",")) || localCityCoordinates(day.city);
    if (!point) return;
    const distance = (Date.parse(day.date) - Date.now()) / 86400000;
    if (distance > 14 || distance < -2) return;
    try {
      const daily = await apiRequest("/api/forecast?" + new URLSearchParams({lat: point.lat, lng: point.lng}));
      const i = daily.time.indexOf(day.date);
      if (i < 0 || !card.isConnected || card.querySelector("[contenteditable=true]")) return;
      const low = daily.temperature_2m_min[i];
      const high = daily.temperature_2m_max[i];
      const code = daily.weather_code[i];
      if (![low, high, code].every(Number.isFinite)) return;
      const [symbol, text] = weatherLabel(code);
      if (!manualTemp) card.querySelector("strong").textContent = Math.round(low) + "～" + Math.round(high) + "°C";
      if (!manualDesc) {
        card.querySelector(".weather-icon").textContent = symbol;
        card.querySelector("small").textContent = text;
      }
      card.title = day.city + " · " + day.date + " · Open-Meteo";
      card.querySelector("a").hidden = false;
    } catch {
      // Keep the existing weather when the forecast service is offline.
    }
  }

  window.setInterval(refreshWeather, 3600000);
  document.addEventListener("visibilitychange", refreshWeather);

  function renderItineraryView(project) {
    const day = activeDay();
    const cityGroups = buildCityGroups(project);
    if (!day) {
      return `
        <section class="city-setup-view">
          <header class="city-setup-head">
            <div>
              <span class="memory-kicker">COUNTRY · CITY · DAYS</span>
              <h2>先按城市拆分这次旅行</h2>
              <p>每个城市独立添加日期、每日行程和一条住宿记录。中转日可以在两个城市里分别建立日期。</p>
            </div>
            <button class="button button-primary" data-action="add-city">${icon("plus")} 添加城市</button>
          </header>
          <div class="city-setup-grid">
            ${cityGroups.length ? cityGroups.map((group) => `
              <article class="city-setup-card">
                <span>${escapeHtml(group.country || "旅行城市")}</span>
                <h3>${escapeHtml(group.city)}</h3>
                <p>${group.days.length} 个日期规划 · ${group.accommodation ? escapeHtml(group.accommodation.hotelName) : "尚未记录住宿"}</p>
                <div class="city-setup-actions">
                  <button class="button button-soft button-small" data-action="add-day" data-city-id="${attr(group.id)}">${icon("plus")} 添加日期</button>
                  <button class="button button-ghost button-small" data-action="edit-accommodation" data-city-id="${attr(group.id)}">${icon("stay")} ${group.accommodation ? "编辑住宿" : "记录住宿"}</button>
                  <button class="button button-danger button-small" data-action="delete-city" data-city-id="${attr(group.id)}">${icon("trash")}</button>
                </div>
              </article>
            `).join("") : `<div class="empty-state"><div><div class="empty-state-icon">${icon("map")}</div><strong>还没有城市</strong><p>添加旅行的第一个城市。</p><button class="button button-primary" data-action="add-city">${icon("plus")} 添加城市</button></div></div>`}
          </div>
        </section>
      `;
    }

    const activeCity = project.cities.find((city) => city.id === day.cityId) ||
      cityGroups.find((group) => group.days.some((entry) => entry.day.id === day.id));
    const dayItems = day.items || [];
    const routeStops = dayItems.slice(0, 5);
    const liveBanner = state.travelMode ? `<div class="live-banner">行中模式：点击左侧圆点标记完成；双击卡片可继续编辑当下的安排。</div>` : "";

    return `
      <div class="itinerary-layout">
        <aside class="day-panel">
          <div class="day-panel-head">
            <strong>每日行程</strong>
            <small>${tripDays(project)} DAYS</small>
          </div>
          <div class="day-list city-group-list">
            ${cityGroups.map((group) => `
              <section class="city-group ${state.collapsedCityIds?.includes(group.id) ? "collapsed" : ""}">
                <header class="city-group-head">
                  <div class="city-group-title">
                    <span>${escapeHtml(group.country || "旅行")}</span>
                    <strong>${escapeHtml(group.city)}</strong>
                    <small>${group.days.length} 个日期</small>
                  </div>
                  <div class="city-group-actions">
                    <button data-action="toggle-city-group" data-city-id="${attr(group.id)}" title="展开或收起城市">${icon("chevron")}</button>
                    <button data-action="add-day" data-city-id="${attr(group.id)}" title="给${attr(group.city)}添加日期">${icon("plus")}</button>
                    <button data-action="edit-accommodation" data-city-id="${attr(group.id)}" title="记录${attr(group.city)}住宿">${icon("stay")}</button>
                  </div>
                </header>
                <div class="city-group-body">
                ${group.accommodation ? `<div class="city-stay-summary">${icon("stay")} <span>${escapeHtml(group.accommodation.hotelName)}</span><small>${formatDate(group.accommodation.checkInDate)}–${formatDate(group.accommodation.checkOutDate)}</small></div>` : `<button class="city-stay-empty" data-action="edit-accommodation" data-city-id="${attr(group.id)}">${icon("plus")} 记录住宿</button>`}
                ${group.transfers.length ? `<div class="city-transfer-list">${group.transfers.map((transfer) => `<div class="city-transfer-note"><span>${transfer.role === "depart" ? "离开城市" : "抵达城市"}</span><strong>${escapeHtml(TRANSPORT_MODES[transfer.segment.mode] || "交通")} · ${escapeHtml([transfer.segment.fromCity, transfer.segment.toCity].filter(Boolean).join(" → "))}</strong><small>${formatDate(transfer.day.date)} ${escapeHtml(transfer.segment.startTime || "")}${transfer.segment.endTime ? `–${transfer.segment.endTime}` : ""}</small></div>`).join("")}</div>` : ""}
                <div class="city-group-days">
                  ${group.days.map(({ day: entry, role }) => {
                    const rolePrefix = role === "from" ? "离开 · " : role === "to" ? "抵达 · " : role === "via" ? "途经 · " : "";
                    return `
                      <button class="day-item ${entry.id === day.id ? "active" : ""}" data-action="select-day" data-day-id="${attr(entry.id)}">
                        <span class="day-date"><strong>${escapeHtml(dayNumber(entry.date))}</strong><span>${escapeHtml(monthShort(entry.date))}</span></span>
                        <span class="day-copy"><strong>DAY ${tripDayLabel(project, entry)} · ${escapeHtml(rolePrefix)}${escapeHtml(entry.city)}</strong><small>${escapeHtml(entry.title)}</small></span>
                        <span class="day-status"></span>
                      </button>
                    `;
                  }).join("")}
                </div>
                </div>
              </section>
            `).join("")}
          </div>
          <div class="day-panel-foot">
            <button class="add-day-button" data-action="add-city">${icon("plus")} 添加城市</button>
          </div>
        </aside>

        <section class="day-content">
          <div class="city-context-bar">
            <div>
              <span>${escapeHtml(activeCity?.country || day.country || "旅行城市")}</span>
              <strong>${escapeHtml(activeCity?.name || activeCity?.city || day.city)}</strong>
              <small>${project.days.filter((entry) => entry.cityId === activeCity?.id).length} 个日期 · ${activeCity?.accommodation ? `住宿：${escapeHtml(activeCity.accommodation.hotelName)}` : "尚未记录住宿"}</small>
            </div>
            <div class="city-context-actions">
              <button class="button button-soft button-small" data-action="add-day" data-city-id="${attr(activeCity?.id || "")}">${icon("plus")} 添加日期</button>
              <button class="button button-ghost button-small" data-action="edit-accommodation" data-city-id="${attr(activeCity?.id || "")}">${icon("stay")} ${activeCity?.accommodation ? "编辑住宿" : "记录住宿"}</button>
              <button class="button button-danger button-small" data-action="delete-city" data-city-id="${attr(activeCity?.id || "")}" title="删除城市">${icon("trash")}</button>
            </div>
          </div>
          ${liveBanner}
          <div class="day-head-card">
            <div class="day-kicker">DAY ${tripDayLabel(project, day)} · ${escapeHtml(weekday(day.date))}</div>
            <div class="day-head-main">
              <div>
                <h2 class="inline-editable" data-inline-edit data-scope="day" data-id="${attr(day.id)}" data-field="title" title="双击编辑今日主题">${escapeHtml(day.title)}</h2>
                <p>${formatFullDate(day.date)} · <span class="inline-editable" data-inline-edit data-scope="day" data-id="${attr(day.id)}" data-field="city" title="双击编辑城市">${escapeHtml(day.city)}</span></p>
                <p class="day-summary-inline inline-editable ${day.summary ? "" : "is-placeholder"}" data-inline-edit data-multiline="true" data-scope="day" data-id="${attr(day.id)}" data-field="summary" title="双击编辑当天小记">${escapeHtml(day.summary || "双击写一句当天小记")}</p>
              </div>
              <div class="day-weather">
                <span class="weather-icon">${escapeHtml(day.weather?.desc && day.weather.desc !== "天气待确认" ? day.weather.icon : "—")}</span>
                <span><strong class="inline-editable" data-inline-edit data-scope="day" data-id="${attr(day.id)}" data-field="weatherTemp" title="双击编辑温度">${escapeHtml(day.weather?.temp || "--°")}</strong><small class="inline-editable" data-inline-edit data-scope="day" data-id="${attr(day.id)}" data-field="weatherDesc" title="双击编辑天气">${escapeHtml(day.weather?.desc || "天气待确认")}</small><a hidden href="https://open-meteo.com/" target="_blank" rel="noopener" style="font-size:10px;color:inherit">Open-Meteo</a></span>
              </div>
            </div>
            <div class="day-route-strip">
              ${routeStops.length ? routeStops.map((item, index) => `${index ? '<span class="route-arrow">→</span>' : ""}<span class="route-stop">${escapeHtml(item.title)}</span>`).join("") : '<span class="text-muted">还没有安排地点</span>'}
            </div>
            <div class="day-actions">
              <button class="button button-soft button-small" data-action="add-item" data-day-id="${attr(day.id)}">${icon("plus")} 添加安排</button>
            </div>

          </div>

          <div class="timeline-card">
            <div class="timeline-head">
              <h3 class="section-title">今日安排 <span>${dayItems.length} 项</span></h3>
            </div>
            ${renderPlans(project, day)}
          </div>

        </section>
      </div>
    `;
  }

  function renderPlans(project, day) {
    if (!day.items.length) {
      return `
        <div class="empty-state">
          <div>
            <div class="empty-state-icon">${icon("route")}</div>
            <strong>这一天还很自由</strong>
            <p>添加交通、餐厅、酒店或任意一个想去的地方。</p>
            <button class="button button-primary button-small" data-action="add-item" data-day-id="${attr(day.id)}">${icon("plus")} 添加第一项安排</button>
          </div>
        </div>
      `;
    }

    return `<div class="plans">${day.items.map((item, index) => renderPlanRow(project, day, item, index)).join("")}</div>`;
  }

  function renderPlanRow(project, day, item, index = 0) {
    const meta = TYPE_META[item.type] || TYPE_META.other;
    const done = itemIsDone(item);
    const subtypeLabel = item.type === "transport" ? TRANSPORT_MODES[item.subtype] || "" : "";
    const costLabel = formatCostParts(itemCostParts(item, project));
    return `
      <div class="plan-row ${done ? "done" : ""} ${item.status === "missed" ? "missed" : ""}" draggable="true" data-day-id="${attr(day.id)}" data-item-id="${attr(item.id)}">
        <div class="plan-time"><span class="plan-drag-handle" title="拖动调整顺序">${icon("more")}</span><span>${item.type === "stay" ? "住宿" : item.type === "transport" ? escapeHtml(item.time || "交通") : `第${index + 1}站`}</span></div>
        <button class="plan-node" data-action="toggle-item" data-item-id="${attr(item.id)}" title="${done ? "标记为未完成" : "标记为已完成"}" aria-label="${done ? "标记为未完成" : "标记为已完成"}">${icon("check")}</button>
        <div class="plan-card" data-category="${attr(item.type)}" data-item-id="${attr(item.id)}" title="双击卡片打开完整编辑">
          <div class="plan-card-top">
            <span class="plan-icon ${escapeHtml(item.type)}">${icon(item.type === "transport" && item.subtype === "plane" ? "plane" : meta.icon)}</span>
            <div class="plan-copy">
              <div class="plan-title-line">
                <strong class="inline-editable" data-inline-edit data-scope="item" data-id="${attr(item.id)}" data-field="title" title="双击编辑行程名称">${escapeHtml(item.title)}</strong>
                <span class="type-tag">${meta.label}${subtypeLabel ? ` · ${subtypeLabel}` : ""}</span>
                ${done ? '<span class="type-tag done-tag">已完成</span>' : ""}
              </div>
              <div class="plan-location">${icon("pin")} <span class="inline-editable" data-inline-edit data-scope="item" data-id="${attr(item.id)}" data-field="location" title="双击编辑地点">${escapeHtml(item.location || "地点待补充")}</span></div>
              ${item.transportSegments?.length ? `<div class="transport-summary">
                ${item.transportSegments.map((segment) => {
                  const segmentPrice = formatCostParts([segmentCostPart(segment, project)]);
                  return `<span><b>${escapeHtml(TRANSPORT_MODES[segment.mode] || "交通")}</b> ${escapeHtml(segment.startTime || "")}${segment.endTime ? `–${escapeHtml(segment.endTime)}` : ""} ${escapeHtml([segment.from, segment.to].filter(Boolean).join(" → "))}${segment.durationMinutes ? ` · 约 ${formatDuration(segment.durationMinutes)}` : ""}${segment.timezoneDiffMinutes ? ` · 时差 ${segment.timezoneDiffMinutes > 0 ? "+" : ""}${(segment.timezoneDiffMinutes / 60).toFixed(segment.timezoneDiffMinutes % 60 ? 1 : 0)} 小时` : ""}${segmentPrice !== "—" ? ` · ${segmentPrice}` : ""}</span>`;
                }).join("")}
                ${item.transportSegments.map((segment) => segment.navigationLegs?.length ? navigationLegsHtml(segment.navigationLegs) : "").join("")}
              </div>` : ""}
              <p class="plan-note inline-editable ${item.notes ? "" : "is-placeholder"}" data-inline-edit data-multiline="true" data-scope="item" data-id="${attr(item.id)}" data-field="notes" title="双击编辑备注">${escapeHtml(item.notes || "双击添加备注")}</p>
              <div class="plan-meta">
                ${item.type === "stay" ? `<span class="meta-chip">${icon("calendar")} ${formatDate(item.checkInDate || "")} 入住</span><span class="meta-chip">${icon("calendar")} ${formatDate(item.checkOutDate || "")} 退房</span>` : item.type === "transport" ? `<span class="meta-chip">${icon("clock")} 计划 ${formatDuration(item.plannedDuration)}</span>` : ""}
                ${item.type === "transport" && item.endTime ? `<span class="meta-chip">${icon("clock")} ${escapeHtml(item.time || "")}–${escapeHtml(item.endTime)} 当地</span>` : ""}
                ${costLabel !== "—" ? `<span class="meta-chip">${icon("wallet")} ${escapeHtml(costLabel)}</span>` : ""}
              </div>
            </div>
            <div class="plan-menu">
              <button class="plan-menu-button" data-action="edit-item" data-item-id="${attr(item.id)}" aria-label="编辑这项安排" title="编辑">${icon("more")}</button>
            </div>
          </div>
        </div>
        <span></span>
      </div>
    `;
  }

  function mapPoints(project) {
    const entries = [];
    project.days.forEach((day) => {
      day.items.forEach((item) => {
        if (item.type === "transport" && item.transportSegments?.length) {
          let segmentPointCount = 0;
          item.transportSegments.forEach((segment, segmentIndex) => {
            if (Number(segment.fromLat) && Number(segment.fromLng)) {
              entries.push({
                day,
                item,
                markerId: `${item.id}::segment-${segmentIndex}-from`,
                pointName: segment.from || `${TRANSPORT_MODES[segment.mode] || "交通"}出发地`,
                pointCity: segment.fromCity || "",
                lat: Number(segment.fromLat),
                lng: Number(segment.fromLng),
                segment,
                segmentIndex,
                endpoint: "from",
                showMarker: SCHEDULED_TRANSPORT_MODES.has(segment.mode)
              });
              segmentPointCount += 1;
            }
            if (Number(segment.toLat) && Number(segment.toLng)) {
              entries.push({
                day,
                item,
                markerId: `${item.id}::segment-${segmentIndex}-to`,
                pointName: segment.to || `${TRANSPORT_MODES[segment.mode] || "交通"}到达地`,
                pointCity: segment.toCity || "",
                lat: Number(segment.toLat),
                lng: Number(segment.toLng),
                segment,
                segmentIndex,
                endpoint: "to",
                showMarker: SCHEDULED_TRANSPORT_MODES.has(segment.mode)
              });
              segmentPointCount += 1;
            }
          });
          if (!segmentPointCount && Number(item.lat) && Number(item.lng)) {
            entries.push({ day, item, markerId: `${item.id}::item`, pointName: item.title, lat: Number(item.lat), lng: Number(item.lng), showMarker: ["stay", "sight", "transport"].includes(item.type) });
          }
        } else if (Number(item.lat) && Number(item.lng)) {
          entries.push({ day, item, markerId: `${item.id}::item`, pointName: item.title, lat: Number(item.lat), lng: Number(item.lng), showMarker: ["stay", "sight", "food", "shopping"].includes(item.type) });
        }
      });
    });
    return entries;
  }

  function markerGraphicName(entry) {
    if (entry.segment) {
      if (entry.segment.mode === "plane") return "plane";
      if (["train", "highspeed"].includes(entry.segment.mode)) return "train";
    }
    if (entry.item.type === "stay") return "stay";
    if (entry.item.type === "sight") return "sight";
    return "transport";
  }

  function groupMapMarkers(entries) {
    const groups = new Map();
    entries.filter((entry) => entry.showMarker).forEach((entry) => {
      const key = `${Number(entry.lat).toFixed(5)}|${Number(entry.lng).toFixed(5)}`;
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          lat: Number(entry.lat),
          lng: Number(entry.lng),
          markerId: entry.markerId,
          pointName: entry.pointName,
          day: entry.day,
          item: entry.item,
          entries: [],
          events: []
        });
      }
      const group = groups.get(key);
      group.entries.push(entry);
      if (entry.segment && entry.endpoint) {
        const modeLabel = TRANSPORT_MODES[entry.segment.mode] || "交通";
        const time = entry.endpoint === "from" ? entry.segment.startTime : entry.segment.endTime;
        group.events.push({ label: entry.endpoint === "from" ? `出发 · ${modeLabel}` : `到达 · ${modeLabel}`, time: time || "" });
      } else if (entry.item.isCityAccommodation) {
        group.events.push({ label: "入住", time: entry.item.checkInDate || "" });
        group.events.push({ label: "退房", time: entry.item.checkOutDate || "" });
      } else if (entry.item.time) {
        group.events.push({ label: entry.item.title, time: entry.item.time });
      } else {
        group.events.push({ label: entry.item.title, time: "" });
      }
    });
    return [...groups.values()].map((group) => {
      const seen = new Set();
      group.events = group.events.filter((event) => {
        const key = `${event.label}|${event.time}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const first = group.entries[0];
      group.markerId = first.markerId;
      group.pointName = first.pointName;
      group.day = first.day;
      group.item = first.item;
      return group;
    });
  }

  function mapEventsHtml(events) {
    return events.map((event) => `<span><b>${escapeHtml(event.label)}</b>${event.time ? `<em>${escapeHtml(event.time)}</em>` : ""}</span>`).join("");
  }

  function projectionFor(points) {
    const lats = points.map(({ item }) => Number(item.lat));
    const lngs = points.map(({ item }) => Number(item.lng));
    let minLat = Math.min(...lats);
    let maxLat = Math.max(...lats);
    let minLng = Math.min(...lngs);
    let maxLng = Math.max(...lngs);
    if (maxLat - minLat < 0.1) {
      minLat -= 0.05;
      maxLat += 0.05;
    }
    if (maxLng - minLng < 0.1) {
      minLng -= 0.05;
      maxLng += 0.05;
    }
    return { minLat, maxLat, minLng, maxLng };
  }

  function pointPosition(item, projection) {
    const x = 11 + ((Number(item.lng) - projection.minLng) / (projection.maxLng - projection.minLng)) * 74;
    const y = 12 + ((projection.maxLat - Number(item.lat)) / (projection.maxLat - projection.minLat)) * 70;
    return {
      x: Math.max(7, Math.min(93, x)),
      y: Math.max(9, Math.min(87, y))
    };
  }

  let travelMap = null;
  let travelMapMarkers = new Map();
  let travelMapMoveTimer = null;
  let intercityRouteLayer = null;
  let localRouteLayer = null;
  let offlineWorldGeoJSON = null;

  function defaultMapView(project) {
    const destination = `${project.destination || ""} ${project.title || ""}`;
    if (/日本|高松|直岛|丰岛|濑户内/.test(destination)) return { center: [34.35, 134.05], zoom: 8 };
    if (/俄罗斯|莫斯科|圣彼得堡|Russia|Moscow/.test(destination)) return { center: [57.4, 34.2], zoom: 4 };
    if (/中国|北京|上海|杭州|成都|西安|云南|新疆|西藏|海南|厦门/.test(destination)) return { center: [35.5, 104.5], zoom: 4 };
    return { center: [30, 20], zoom: 2 };
  }

  function markerPopupHtml(project, day, item, pointName = "", events = []) {
    const meta = TYPE_META[item.type] || TYPE_META.other;
    const externalProvider = PROVIDERS[state.mapProvider] || PROVIDERS.yandex;
    const externalUrl = externalProvider.build(item);
    return `
      <div class="travel-popup-content">
        <span class="travel-popup-kicker">DAY ${tripDayLabel(project, day)} · ${escapeHtml(item.time || "--:--")} · ${meta.label}</span>
        <h3>${escapeHtml(pointName || item.title)}</h3>
        <p>${escapeHtml(pointName && pointName !== item.title ? item.title : item.location || "地点待补充")}</p>
        ${events.length ? `<div class="map-event-list">${mapEventsHtml(events)}</div>` : ""}
        <div class="travel-popup-meta">
          <span>${icon("clock")} ${formatDuration(item.plannedDuration)}</span>
          ${item.endTime ? `<span>${icon("clock")} ${escapeHtml(item.time || "")}–${escapeHtml(item.endTime)}</span>` : ""}
          ${item.openingHours ? `<span>${icon("sun")} ${escapeHtml(item.openingHours)}</span>` : ""}
          ${item.actualDuration ? `<span>${icon("refresh")} 实际 ${formatDuration(item.actualDuration)}</span>` : ""}
        </div>
        <div class="travel-popup-actions">
          ${item.isCityAccommodation
            ? `<button data-action="edit-accommodation" data-city-id="${attr(item.cityId)}">${icon("edit")} 编辑住宿</button><a href="${attr(externalUrl)}" target="_blank" rel="noopener noreferrer">${icon("navigation")} ${externalProvider.short}</a>`
            : `<button data-action="edit-item" data-item-id="${attr(item.id)}">${icon("edit")} 编辑地点</button><a href="${attr(externalUrl)}" target="_blank" rel="noopener noreferrer">${icon("navigation")} ${externalProvider.short}</a>`}
        </div>
      </div>
    `;
  }

  function intercityModeVisual(mode) {
    if (mode === "plane") return { iconName: "plane", color: "#3f8290", dashArray: "3 10", label: "飞机" };
    if (mode === "train" || mode === "highspeed") return { iconName: "train", color: "#c08b2e", dashArray: "12 7", label: TRANSPORT_MODES[mode] };
    if (mode === "ferry") return { iconName: "navigation", color: "#4d8c67", dashArray: "8 8", label: "轮渡" };
    return { iconName: "navigation", color: "#e17451", dashArray: "4 8", label: "城际交通" };
  }

  function updateLocalRouteVisibility() {
    if (!travelMap || !localRouteLayer) return;
    const shouldShow = travelMap.getZoom() >= 10;
    if (shouldShow && !travelMap.hasLayer(localRouteLayer)) localRouteLayer.addTo(travelMap);
    if (!shouldShow && travelMap.hasLayer(localRouteLayer)) travelMap.removeLayer(localRouteLayer);
  }

  function redrawRouteLines(project) {
    if (!travelMap || !window.L) return;
    if (intercityRouteLayer) travelMap.removeLayer(intercityRouteLayer);
    if (localRouteLayer) travelMap.removeLayer(localRouteLayer);
    intercityRouteLayer = L.layerGroup().addTo(travelMap);
    localRouteLayer = L.layerGroup();
    const allEntries = mapPoints(project);
    project.days.forEach((day) => {
      const dayEntries = allEntries.filter((entry) => entry.day.id === day.id);
      for (let index = 1; index < dayEntries.length; index += 1) {
        const start = dayEntries[index - 1];
        const end = dayEntries[index];
        const distance = haversineDistanceKm(start.lat, start.lng, end.lat, end.lng);
        if (distance < 0.01) continue;
        const segment = end.segment || start.segment;
        const mode = segment?.mode || "";
        const scheduled = SCHEDULED_TRANSPORT_MODES.has(mode);
        const intercity = scheduled && (distance >= 30 || ["plane", "ferry"].includes(mode));
        if (intercity) {
          const visual = intercityModeVisual(mode);
          L.polyline([[start.lat, start.lng], [end.lat, end.lng]], {
            color: visual.color,
            weight: 3.2,
            opacity: 0.86,
            dashArray: visual.dashArray,
            lineCap: "round"
          }).addTo(intercityRouteLayer);
          const midpoint = L.latLng((start.lat + end.lat) / 2, (start.lng + end.lng) / 2);
          L.marker(midpoint, {
            interactive: false,
            icon: L.divIcon({
              className: "intercity-mode-marker-wrap",
              html: `<span class="intercity-mode-marker" style="--route-color:${visual.color}" title="${visual.label}">${icon(visual.iconName)}</span>`,
              iconSize: [28, 28],
              iconAnchor: [14, 14]
            })
          }).addTo(intercityRouteLayer);
        } else {
          L.polyline([[start.lat, start.lng], [end.lat, end.lng]], {
            color: "#617a72",
            weight: 2,
            opacity: 0.42,
            dashArray: "4 7",
            lineCap: "round"
          }).addTo(localRouteLayer);
        }
      }
    });
    updateLocalRouteVisibility();
  }

  function fitTravelMap(project, animate = true) {
    if (!travelMap || !project) return;
    const points = mapPoints(project);
    const options = { padding: [46, 46], maxZoom: 13, animate };
    if (points.length > 1) {
      travelMap.fitBounds(L.latLngBounds(points.map((entry) => [entry.lat, entry.lng])), options);
    } else if (points.length === 1) {
      travelMap.setView([points[0].lat, points[0].lng], 13, { animate });
    } else {
      const fallback = defaultMapView(project);
      travelMap.setView(fallback.center, fallback.zoom, { animate });
    }
  }

  function updateMapZoomLabel() {
    if (!travelMap) return;
    const label = $("#mapZoomLabel");
    if (label) label.textContent = `Z${travelMap.getZoom()}`;
  }

  let activeTileLayer = null;
  let tileStatusTimer = null;
  let nearbyPlacesLayer = null;

  function updateMapBaseStatus(text, isError = false) {
    const status = $("#mapBaseStatus");
    if (!status) return;
    status.textContent = text;
    status.classList.toggle("error", isError);
  }

  function tileCandidates(project, style) {
    const carto = {
      label: "CARTO · OSM",
      url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      subdomains: "abcd",
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
    };
    const esriStreet = {
      label: "Esri 世界街道",
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      maxZoom: 19,
      attribution: "Tiles &copy; Esri"
    };
    const osm = {
      label: "OpenStreetMap",
      url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      subdomains: "abc",
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    };
    if (style === "satellite") {
      return [
        {
          label: "Esri 卫星影像",
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          maxZoom: 19,
          attribution: "Tiles &copy; Esri"
        },
        carto,
        osm
      ];
    }
    if (style === "terrain") {
      return [
        {
          label: "OpenTopoMap 地形",
          url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
          subdomains: "abc",
          maxZoom: 17,
          attribution: 'Map data &copy; OpenStreetMap, style &copy; <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a>'
        },
        {
          label: "Esri 地形",
          url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
          maxZoom: 19,
          attribution: "Tiles &copy; Esri"
        },
        carto
      ];
    }
    if (project.mapRegion === "domestic") {
      return [
        {
          label: "高德地图底图",
          url: "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}",
          subdomains: "1234",
          maxZoom: 18,
          attribution: "&copy; 高德地图"
        },
        esriStreet,
        carto,
        osm
      ];
    }
    return [carto, esriStreet, osm];
  }

  function addBaseTileLayer(project) {
    if (!travelMap) return;
    if (activeTileLayer) {
      travelMap.removeLayer(activeTileLayer);
      activeTileLayer = null;
    }
    const candidates = tileCandidates(project, state.mapStyle || "street");
    let candidateIndex = 0;
    let errorCount = 0;
    window.clearTimeout(tileStatusTimer);
    updateMapBaseStatus("正在加载真实地图…");
    tileStatusTimer = window.setTimeout(() => {
      if (!travelMap) return;
      updateMapBaseStatus("底图加载较慢，可切换地图应用", true);
    }, 7000);

    const addCandidate = () => {
      if (!travelMap) return;
      const config = candidates[candidateIndex];
      errorCount = 0;
      activeTileLayer = L.tileLayer(config.url, {
        subdomains: config.subdomains || "abc",
        maxZoom: config.maxZoom || 19,
        errorTileUrl: "./assets/map-tile-fallback.svg",
        attribution: config.attribution,
        keepBuffer: 4,
        updateWhenIdle: false,
        updateWhenZooming: true
      });
      activeTileLayer.on("tileload", () => {
        window.clearTimeout(tileStatusTimer);
        updateMapBaseStatus(`真实底图 · ${config.label}`);
      });
      activeTileLayer.on("tileerror", () => {
        errorCount += 1;
        if (errorCount < 4) return;
        if (candidateIndex < candidates.length - 1) {
          travelMap.removeLayer(activeTileLayer);
          candidateIndex += 1;
          addCandidate();
        } else {
          window.clearTimeout(tileStatusTimer);
          updateMapBaseStatus("底图加载失败 · 请使用右侧地图应用", true);
        }
      });
      activeTileLayer.addTo(travelMap);
    };
    addCandidate();
  }

  function poiCategory(tags) {
    if (tags.tourism) return tags.tourism;
    if (tags.amenity) return tags.amenity;
    if (tags.historic) return tags.historic;
    return tags.shop ? "商店" : "地点";
  }

  function nearbyPoiPopupHtml(poi, project) {
    const provider = PROVIDERS[state.mapProvider] || PROVIDERS.yandex;
    const externalUrl = provider.build({ title: poi.name, location: poi.name, lat: poi.lat, lng: poi.lng });
    return `<div class="nearby-poi-popup">
      <span>${escapeHtml(poiCategory(poi.tags))}</span>
      <h3>${escapeHtml(poi.name)}</h3>
      <p>${escapeHtml(poi.address || "地址未收录")}</p>
      <div class="nearby-poi-hours">${icon("clock")} ${escapeHtml(poi.openingHours || "营业时间未收录")}</div>
      <div class="nearby-poi-actions">
        <button data-action="add-nearby-poi" data-name="${attr(poi.name)}" data-address="${attr(poi.address || "")}" data-lat="${attr(poi.lat)}" data-lng="${attr(poi.lng)}" data-hours="${attr(poi.openingHours || "")}">${icon("plus")} 加入行程</button>
        <a href="${attr(externalUrl)}" target="_blank" rel="noopener noreferrer">${icon("navigation")} ${provider.short}</a>
      </div>
    </div>`;
  }

  async function loadNearbyPlaces(project) {
    if (!travelMap) return;
    if (nearbyPlacesLayer) {
      travelMap.removeLayer(nearbyPlacesLayer);
      nearbyPlacesLayer = null;
      const button = $("#nearbyPlacesBtn");
      if (button) button.classList.remove("active");
      toast("已清除周边地点");
      return;
    }
    const button = $("#nearbyPlacesBtn");
    if (button) {
      button.disabled = true;
      button.classList.add("loading");
      button.innerHTML = `${icon("refresh")} 加载中…`;
    }
    const center = travelMap.getCenter();
    const around = `(around:1500,${center.lat.toFixed(5)},${center.lng.toFixed(5)})`;
    const query = `[out:json][timeout:15];(nwr${around}["name"]["tourism"~"attraction|museum|viewpoint|gallery"];nwr${around}["name"]["amenity"~"restaurant|cafe|theatre|place_of_worship"];nwr${around}["name"]["historic"];);out center 60;`;
    const urls = [
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
      `https://overpass.kumi.systems/api/interpreter?data=${encodeURIComponent(query)}`
    ];
    let data = null;
    for (const url of urls) {
      try {
        const response = await fetch(url, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        data = await response.json();
        break;
      } catch (error) {
        console.warn("Nearby places provider failed:", error);
      }
    }
    if (button) {
      button.disabled = false;
      button.classList.remove("loading");
      button.innerHTML = `${icon("pin")} 周边地点`;
    }
    if (!data?.elements) {
      toast("周边地点服务暂时不可用，请稍后再试", "!");
      return;
    }
    nearbyPlacesLayer = L.layerGroup().addTo(travelMap);
    let count = 0;
    data.elements.forEach((element) => {
      const tags = element.tags || {};
      if (!tags.name) return;
      const lat = element.lat ?? element.center?.lat;
      const lng = element.lon ?? element.center?.lon;
      if (!Number(lat) || !Number(lng)) return;
      const poi = {
        name: tags.name,
        tags,
        lat: Number(lat),
        lng: Number(lng),
        openingHours: tags.opening_hours || "",
        address: tags["addr:full"] || [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ")
      };
      const marker = L.circleMarker([poi.lat, poi.lng], {
        radius: 5,
        color: "#ffffff",
        weight: 2,
        fillColor: state.mapStyle === "satellite" ? "#e5b75c" : "#3f8290",
        fillOpacity: 0.95,
        bubblingMouseEvents: false
      }).addTo(nearbyPlacesLayer);
      marker.bindTooltip(
        `<div class="poi-tooltip"><strong>${escapeHtml(poi.name)}</strong><span>${escapeHtml(poi.openingHours || "营业时间未收录")}</span></div>`,
        { direction: "top", offset: [0, -7], className: "nearby-poi-tooltip", opacity: 1 }
      );
      marker.bindPopup(nearbyPoiPopupHtml(poi, project), { maxWidth: 270, minWidth: 220, className: "travel-popup" });
      count += 1;
    });
    if (button) button.classList.add("active");
    if (count) toast(`已加载 ${count} 个周边地点，悬停可查看营业时间`);
    else toast("附近暂时没有收录到可展示的地点");
  }

  async function addOfflineWorldLayer() {
    if (!travelMap || !window.L) return;
    travelMap.createPane("offlineWorld");
    travelMap.getPane("offlineWorld").style.zIndex = "150";
    travelMap.getPane("offlineWorld").style.pointerEvents = "none";
    if (!offlineWorldGeoJSON) {
      try {
        const response = await fetch("./assets/world-countries.geojson");
        if (response.ok) offlineWorldGeoJSON = await response.json();
      } catch (error) {
        console.warn("Offline world map could not be loaded:", error);
      }
    }
    if (!offlineWorldGeoJSON || !travelMap) return;
    L.geoJSON(offlineWorldGeoJSON, {
      pane: "offlineWorld",
      interactive: false,
      style: {
        color: "rgba(60, 88, 80, 0.28)",
        weight: 0.8,
        fillColor: "#cfded3",
        fillOpacity: 0.72
      }
    }).addTo(travelMap);
  }

  function initTravelMap(project) {
    if (!project || !window.L) return;
    const container = $("#travelLeafletMap");
    if (!container) return;
    if (travelMap) {
      travelMap.remove();
      travelMap = null;
    }
    travelMapMarkers = new Map();

    travelMap = L.map(container, {
      zoomControl: false,
      attributionControl: true,
      minZoom: 2,
      maxZoom: 19,
      zoomSnap: 0.5,
      wheelPxPerZoomLevel: 95,
      worldCopyJump: true,
      preferCanvas: true
    });
    travelMap.attributionControl.setPosition("bottomleft");
    addOfflineWorldLayer();
    addBaseTileLayer(project);

    const savedView = state.mapViews?.[project.id];
    if (savedView?.center && Number.isFinite(savedView.zoom)) {
      travelMap.setView(savedView.center, savedView.zoom);
    } else {
      const fallback = defaultMapView(project);
      travelMap.setView(fallback.center, fallback.zoom);
      window.setTimeout(() => fitTravelMap(project, false), 80);
    }

    redrawRouteLines(project);

    const points = mapPoints(project);
    const markerPoints = groupMapMarkers(points);
    markerPoints.forEach((entry, index) => {
      const { day, item, markerId, pointName, segment, endpoint, events } = entry;
      const meta = TYPE_META[item.type] || TYPE_META.other;
      const markerColor = CATEGORY_META[item.type]?.color || CATEGORY_META.other.color;
      const markerIcon = L.divIcon({
        className: "travel-marker-wrap",
        html: `<div class="travel-marker marker-${attr(item.type)}" style="--marker-color:${markerColor}"><span>${icon(markerGraphicName(entry))}</span><i>${escapeHtml(pointName)}</i></div>`,
        iconSize: [38, 46],
        iconAnchor: [19, 44],
        popupAnchor: [0, -38]
      });
      const marker = L.marker([entry.lat, entry.lng], {
        icon: markerIcon,
        draggable: true,
        autoPan: true,
        riseOnHover: true,
        title: pointName
      }).addTo(travelMap);
      marker.bindPopup(markerPopupHtml(project, day, item, pointName, events), {
        maxWidth: 285,
        minWidth: 220,
        className: "travel-popup",
        closeButton: true,
        autoPanPadding: [28, 28]
      });
      const timeText = segment
        ? `${segment.startTime || ""}${segment.endTime ? `–${segment.endTime}` : ""}${segment.timezoneDiffMinutes ? ` · 时差 ${segment.timezoneDiffMinutes > 0 ? "+" : ""}${(segment.timezoneDiffMinutes / 60).toFixed(segment.timezoneDiffMinutes % 60 ? 1 : 0)}h` : ""}`
        : item.openingHours || `${item.time || ""}${item.endTime ? `–${item.endTime}` : ""}`;
      marker.bindTooltip(
        `<div class="poi-tooltip"><strong>${escapeHtml(pointName)}</strong>${events.length ? mapEventsHtml(events) : `<span>${escapeHtml(timeText)}</span>`}</div>`,
        { direction: "top", offset: [0, -38], className: "nearby-poi-tooltip", opacity: 1 }
      );
      const selectMarker = () => {
        state.selectedMapItemId = markerId;
        state.activeDayId = day.id;
        saveState();
        $$(".route-stop-row").forEach((row) => row.classList.toggle("selected", row.dataset.markerId === markerId));
      };
      marker.on("click", selectMarker);
      const markerElement = marker.getElement();
      markerElement?.addEventListener("click", (event) => {
        event.stopPropagation();
        selectMarker();
        marker.openPopup();
      });
      markerElement?.addEventListener("pointerdown", () => {
        window.setTimeout(() => {
          if (marker.isPopupOpen()) return;
          selectMarker();
          marker.openPopup();
        }, 60);
      });
      marker.on("dragstart", () => {
        container.classList.add("is-dragging-marker");
        marker.closePopup();
      });
      marker.on("dragend", (event) => {
        const latlng = event.target.getLatLng();
        entry.entries.forEach((groupedEntry) => {
          if (groupedEntry.segment && groupedEntry.endpoint) {
            groupedEntry.segment[`${groupedEntry.endpoint}Lat`] = Number(latlng.lat.toFixed(6));
            groupedEntry.segment[`${groupedEntry.endpoint}Lng`] = Number(latlng.lng.toFixed(6));
          } else if (groupedEntry.item.isCityAccommodation) {
            const city = project.cities.find((cityEntry) => cityEntry.id === groupedEntry.item.cityId);
            if (city?.accommodation) {
              city.accommodation.lat = Number(latlng.lat.toFixed(6));
              city.accommodation.lng = Number(latlng.lng.toFixed(6));
            }
          } else {
            groupedEntry.item.lat = Number(latlng.lat.toFixed(6));
            groupedEntry.item.lng = Number(latlng.lng.toFixed(6));
          }
        });
        state.selectedMapItemId = markerId;
        container.classList.remove("is-dragging-marker");
        redrawRouteLines(project);
        saveState();
        toast(`「${pointName}」的位置已更新`);
      });
      travelMapMarkers.set(markerId, marker);
    });

    // Independent city labels remain visible even when a raster provider is slow.
    const cityGroups = new Map();
    const declaredCities = new Set((project.cities || []).map((city) => normalizeSearch(city.name)));
    points.forEach((entry) => {
      const parts = String(entry.day.city || "").split(/→|->/).map((part) => part.trim()).filter(Boolean);
      const city = entry.pointCity || (parts.length > 1
        ? (entry.endpoint === "to" ? parts[parts.length - 1] : parts[0])
        : (parts[0] || entry.pointName));
      if (!city || !declaredCities.has(normalizeSearch(city))) return;
      const current = cityGroups.get(city) || { lat: 0, lng: 0, count: 0 };
      current.lat += entry.lat;
      current.lng += entry.lng;
      current.count += 1;
      cityGroups.set(city, current);
    });
    cityGroups.forEach((group, city) => {
      const label = L.marker([group.lat / group.count, group.lng / group.count], {
        interactive: false,
        icon: L.divIcon({
          className: "map-city-label-wrap",
          html: `<span class="map-city-label">${escapeHtml(city)}</span>`,
          iconSize: [1, 1],
          iconAnchor: [0, 0]
        }),
        zIndexOffset: -100
      }).addTo(travelMap);
      label.getElement()?.classList.add("map-city-label-marker");
    });

    travelMap.on("click", (event) => {
      state.mapAddingMarker = false;
      saveState();
      render();
      openItemModal(null, state.activeDayId, {
        title: "",
        location: `${event.latlng.lat.toFixed(5)}, ${event.latlng.lng.toFixed(5)}`,
        lat: Number(event.latlng.lat.toFixed(6)),
        lng: Number(event.latlng.lng.toFixed(6))
      });
    });

    travelMap.on("zoomend", () => {
      updateMapZoomLabel();
      updateLocalRouteVisibility();
    });
    travelMap.on("moveend", () => {
      window.clearTimeout(travelMapMoveTimer);
      travelMapMoveTimer = window.setTimeout(() => {
        if (!travelMap) return;
        const center = travelMap.getCenter();
        state.mapViews = state.mapViews || {};
        state.mapViews[project.id] = {
          center: [Number(center.lat.toFixed(5)), Number(center.lng.toFixed(5))],
          zoom: travelMap.getZoom()
        };
        saveState();
      }, 250);
    });

    if (!travelMapMarkers.has(state.selectedMapItemId) && markerPoints.length) {
      state.selectedMapItemId = markerPoints[0].markerId;
    }
    const selectedMarker = travelMapMarkers.get(state.selectedMapItemId);
    if (selectedMarker) {
      window.setTimeout(() => selectedMarker.openPopup(), 180);
    }
    updateMapZoomLabel();
    window.setTimeout(() => travelMap?.invalidateSize(), 80);
  }

  function embedRoutePoints(project) {
    const all = groupMapMarkers(mapPoints(project));
    const day = activeDay();
    const current = day ? all.filter((entry) => entry.entries.some((nested) => nested.day.id === day.id)) : [];
    return current.length ? current : all;
  }

  function mapIframeData(project) {
    const providerKey = PROVIDERS[state.mapProvider] ? state.mapProvider : "yandex";
    const provider = PROVIDERS[providerKey];
    const points = embedRoutePoints(project);
    const start = points[0];
    const end = points[points.length - 1];
    const fallback = defaultMapView(project);
    const center = start ? [start.lat, start.lng] : fallback.center;
    const zoom = start ? 12 : fallback.zoom;
    const startName = start?.pointName || project.destination;
    const endName = end?.pointName || startName;
    let url = "";
    if (providerKey === "custom") {
      url = project.customMapEmbedUrl || "";
    } else if (providerKey === "amap") {
      url = start && end && start !== end
        ? `https://ditu.amap.com/dir?from%5Bname%5D=${encodeURIComponent(startName)}&from%5Blonlat%5D=${start.lng},${start.lat}&to%5Bname%5D=${encodeURIComponent(endName)}&to%5Blonlat%5D=${end.lng},${end.lat}&type=bus`
        : start
          ? `https://uri.amap.com/marker?position=${start.lng},${start.lat}&name=${encodeURIComponent(startName)}&src=mytravelmap&coordinate=gaode&callnative=0`
          : "https://ditu.amap.com/";
    } else if (providerKey === "google") {
      url = start && end && start !== end
        ? `https://www.google.com/maps?saddr=${start.lat},${start.lng}&daddr=${end.lat},${end.lng}&output=embed&hl=${mapLanguage(project.cities?.[0]?.country || "")}`
        : start
          ? `https://www.google.com/maps?q=${start.lat},${start.lng}&output=embed&hl=${mapLanguage(project.cities?.[0]?.country || "")}`
          : "https://www.google.com/maps?output=embed";
    } else if (providerKey === "twogis") {
      url = `https://widgets.2gis.com/widget?type=firmsonmap&options=${encodeURIComponent(JSON.stringify({ pos: { lat: center[0], lon: center[1], zoom } }))}`;
    } else if (providerKey === "osm") {
      const allPoints = points.length ? points : [{ lat: center[0], lng: center[1] }];
      const lats = allPoints.map((entry) => entry.lat);
      const lngs = allPoints.map((entry) => entry.lng);
      const pad = 0.025;
      const bbox = [Math.min(...lngs) - pad, Math.min(...lats) - pad, Math.max(...lngs) + pad, Math.max(...lats) + pad].join("%2C");
      url = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${start ? `&marker=${start.lat}%2C${start.lng}` : ""}`;
    } else {
      url = `https://yandex.com/map-widget/v1/?ll=${center[1]}%2C${center[0]}&z=${zoom}`;
      if (start && end && start !== end) {
        url += `&rtext=${start.lat}%2C${start.lng}~${end.lat}%2C${end.lng}&rtt=auto`;
      } else if (start) {
        url += `&pt=${start.lng}%2C${start.lat}%2Cpm2rdm`;
      }
    }
    const routeItem = start
      ? { title: startName, location: startName, lat: start.lat, lng: start.lng, country: start.item.country || project.cities?.[0]?.country || "", customMapOpenUrl: project.customMapOpenUrl }
      : { title: project.destination, location: project.destination, customMapOpenUrl: project.customMapOpenUrl };
    return { providerKey, provider, url, externalUrl: provider.build(routeItem), start, end, points };
  }

  function markerColorForPoint(entry) {
    if (entry.item.isCityAccommodation || entry.item.type === "stay") return "#8b73a7";
    if (entry.item.type === "sight") return "#5f9272";
    if (entry.item.type === "food") return "#d66f4d";
    if (entry.item.type === "shopping") return "#c4943f";
    return "#557f8b";
  }

  function hierarchyPointHtml(entry) {
    return `<span class="hierarchy-marker-dot" style="--point-color:${markerColorForPoint(entry)}">${icon(entry.item.isCityAccommodation ? "stay" : TYPE_META[entry.item.type]?.icon || "pin")}</span>`;
  }

  function entriesForCity(project, city) {
    const entries = [];
    project.days.filter((day) => day.cityId === city.id || normalizeSearch(splitCityNames(day.city)[0] || "") === normalizeSearch(city.name)).forEach((day) => {
      (day.items || []).forEach((item) => {
        if (Number(item.lat) && Number(item.lng)) {
          entries.push({ day, item, markerId: `${item.id}::item`, pointName: item.title, lat: Number(item.lat), lng: Number(item.lng), showMarker: true });
        }
        (item.transportSegments || []).forEach((segment, index) => {
          if (normalizeSearch(segment.fromCity || "") === normalizeSearch(city.name) && Number(segment.fromLat) && Number(segment.fromLng)) {
            entries.push({ day, item, markerId: `${item.id}::city-${city.id}-from-${index}`, pointName: segment.from, pointCity: city.name, lat: Number(segment.fromLat), lng: Number(segment.fromLng), segment, segmentIndex: index, endpoint: "from", showMarker: true });
          }
          if (normalizeSearch(segment.toCity || "") === normalizeSearch(city.name) && Number(segment.toLat) && Number(segment.toLng)) {
            entries.push({ day, item, markerId: `${item.id}::city-${city.id}-to-${index}`, pointName: segment.to, pointCity: city.name, lat: Number(segment.toLat), lng: Number(segment.toLng), segment, segmentIndex: index, endpoint: "to", showMarker: true });
          }
        });
      });
    });
    project.days.forEach((day) => (day.items || []).forEach((item) => {
      (item.transportSegments || []).forEach((segment, index) => {
        if (normalizeSearch(segment.fromCity || "") === normalizeSearch(city.name) && Number(segment.fromLat) && Number(segment.fromLng)) {
          entries.push({ day, item, markerId: `${item.id}::city-${city.id}-global-from-${index}`, pointName: segment.from, pointCity: city.name, lat: Number(segment.fromLat), lng: Number(segment.fromLng), segment, segmentIndex: index, endpoint: "from", showMarker: true });
        }
        if (normalizeSearch(segment.toCity || "") === normalizeSearch(city.name) && Number(segment.toLat) && Number(segment.toLng)) {
          entries.push({ day, item, markerId: `${item.id}::city-${city.id}-global-to-${index}`, pointName: segment.to, pointCity: city.name, lat: Number(segment.toLat), lng: Number(segment.toLng), segment, segmentIndex: index, endpoint: "to", showMarker: true });
        }
      });
    }));
    if (city.accommodation && Number(city.accommodation.lat) && Number(city.accommodation.lng)) {
      entries.push({
        day: { id: `city-${city.id}`, city: city.name, country: city.country },
        item: { id: `city-stay-${city.id}`, type: "stay", title: city.accommodation.hotelName, location: city.accommodation.address, lat: Number(city.accommodation.lat), lng: Number(city.accommodation.lng), checkInDate: city.accommodation.checkInDate, checkOutDate: city.accommodation.checkOutDate, isCityAccommodation: true, cityId: city.id },
        markerId: `city-stay-${city.id}`,
        pointName: city.accommodation.hotelName,
        lat: Number(city.accommodation.lat),
        lng: Number(city.accommodation.lng),
        showMarker: true
      });
    }
    return groupMapMarkers(entries);
  }

  function cityMapCenter(project, city) {
    const entries = entriesForCity(project, city);
    if (entries.length) {
      return {
        lat: entries.reduce((sum, entry) => sum + entry.lat, 0) / entries.length,
        lng: entries.reduce((sum, entry) => sum + entry.lng, 0) / entries.length
      };
    }
    if (Number(city.lat) && Number(city.lng)) return { lat: Number(city.lat), lng: Number(city.lng) };
    return null;
  }

  function fitHierarchyMap(project) {
    if (!travelMap) return;
    if (state.mapLevel === "day") {
      const day = project.days.find((entry) => entry.id === state.mapDayId);
      const entries = day ? groupMapMarkers(mapPoints(project).filter((entry) => entry.day.id === day.id)) : [];
      if (entries.length > 1) return travelMap.fitBounds(L.latLngBounds(entries.map((entry) => [entry.lat, entry.lng])), { padding: [55, 55], maxZoom: 15 });
      if (entries.length === 1) return travelMap.setView([entries[0].lat, entries[0].lng], 14);
    }
    if (state.mapLevel === "city") {
      const city = project.cities.find((entry) => entry.id === state.mapCityId);
      const entries = city ? entriesForCity(project, city) : [];
      if (entries.length > 1) return travelMap.fitBounds(L.latLngBounds(entries.map((entry) => [entry.lat, entry.lng])), { padding: [55, 55], maxZoom: 14 });
      if (entries.length === 1) return travelMap.setView([entries[0].lat, entries[0].lng], 13);
      const center = city ? cityMapCenter(project, city) : null;
      if (center) return travelMap.setView([center.lat, center.lng], 12);
    }
    const positions = project.cities.map((city) => cityMapCenter(project, city)).filter(Boolean);
    if (positions.length > 1) travelMap.fitBounds(L.latLngBounds(positions.map((point) => [point.lat, point.lng])), { padding: [55, 55], maxZoom: 6 });
    else if (positions.length === 1) travelMap.setView([positions[0].lat, positions[0].lng], 6);
    else {
      const fallback = defaultMapView(project);
      travelMap.setView(fallback.center, fallback.zoom);
    }
  }

  function addHierarchyMarker(entry, options = {}) {
    if (!travelMap) return;
    const marker = L.marker([entry.lat, entry.lng], {
      icon: L.divIcon({
        className: "hierarchy-marker-wrap",
        html: hierarchyPointHtml(entry),
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      }),
      title: entry.pointName || entry.item.title,
      riseOnHover: true
    }).addTo(travelMap);
    const events = entry.events || [];
    marker.bindTooltip(
      `<div class="poi-tooltip"><strong>${escapeHtml(entry.pointName || entry.item.title)}</strong>${events.length ? mapEventsHtml(events) : `<span>${escapeHtml(entry.item.location || "")}</span>`}</div>`,
      { direction: "top", offset: [0, -12], className: "nearby-poi-tooltip", opacity: 1 }
    );
    marker.bindPopup(
      `<div class="travel-popup-content"><span class="travel-popup-kicker">${escapeHtml(TYPE_META[entry.item.type]?.label || "地点")}</span><h3>${escapeHtml(entry.pointName || entry.item.title)}</h3><p>${escapeHtml(entry.item.location || "")}</p>${events.length ? `<div class="map-event-list">${mapEventsHtml(events)}</div>` : ""}</div>`,
      { maxWidth: 260, minWidth: 210, className: "travel-popup" }
    );
    if (options.openPopup) window.setTimeout(() => marker.openPopup(), 180);
  }

  async function ensureMissingCityCoordinates(project) {
    const missing = project.cities.filter((city) => !cityMapCenter(project, city) && !city.geocodeAttempted);
    if (!missing.length) return;
    let changed = false;
    await Promise.all(missing.map(async (city) => {
      city.geocodeAttempted = true;
      const local = localCityCoordinates(city.name);
      if (local) {
        city.lat = local.lat;
        city.lng = local.lng;
        city.country = city.country || local.country || "";
        changed = true;
        return;
      }
      try {
        const results = await searchRemotePlaces(city.name, "city");
        const match = results[0];
        if (match) {
          city.lat = match.lat;
          city.lng = match.lng;
          city.country = city.country || match.country || "";
          changed = true;
        }
      } catch (error) {
        // Offline mode keeps the city in the list even without a map coordinate.
      }
    }));
    if (changed) {
      saveState();
      if (state.activeTab === "map") render();
    }
  }

  function addHierarchyTiles() {
    if (!travelMap) return;
    L.control.attribution({ prefix: false }).addTo(travelMap);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      subdomains: "abc",
      errorTileUrl: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(travelMap);
  }

  function initHierarchyMap(project) {
    if (!project || !window.L) return;
    const container = $("#hierarchyMap");
    if (!container) return;
    if (travelMap) {
      travelMap.remove();
      travelMap = null;
    }
    travelMap = L.map(container, {
      zoomControl: false,
      attributionControl: false,
      minZoom: 2,
      maxZoom: 16
    });
    addOfflineWorldLayer();
    addHierarchyTiles();
    ensureMissingCityCoordinates(project);
    travelMap.on("zoomend", updateMapZoomLabel);

    if (state.mapLevel === "day") {
      const day = project.days.find((entry) => entry.id === state.mapDayId);
      const entries = day ? groupMapMarkers(mapPoints(project).filter((entry) => entry.day.id === day.id)) : [];
      if (entries.length > 1) {
        L.polyline(entries.map((entry) => [entry.lat, entry.lng]), {
          color: "#d66f4d",
          weight: 4,
          opacity: 0.9,
          lineCap: "round",
          lineJoin: "round"
        }).addTo(travelMap);
      }
      entries.forEach((entry) => addHierarchyMarker(entry));
    } else if (state.mapLevel === "city") {
      const city = project.cities.find((entry) => entry.id === state.mapCityId);
      if (city) entriesForCity(project, city).forEach((entry) => addHierarchyMarker(entry));
    } else {
      const positions = new Map();
      project.cities.forEach((city) => {
        const center = cityMapCenter(project, city);
        if (center) positions.set(city.id, center);
      });
      const explicit = [];
      project.days.forEach((day) => (day.items || []).forEach((item) => {
        (item.transportSegments || []).forEach((segment) => {
          if (!Number(segment.fromLat) || !Number(segment.fromLng) || !Number(segment.toLat) || !Number(segment.toLng)) return;
          if (normalizeSearch(segment.fromCity || "") === normalizeSearch(segment.toCity || "")) return;
          explicit.push({ from: [Number(segment.fromLat), Number(segment.fromLng)], to: [Number(segment.toLat), Number(segment.toLng)], mode: segment.mode, label: `${segment.fromCity || segment.from || "出发地"} → ${segment.toCity || segment.to || "目的地"}` });
        });
      }));
      if (explicit.length) {
        explicit.forEach((route) => {
          L.polyline([route.from, route.to], { color: "#d66f4d", weight: 3, opacity: 0.82, dashArray: "5 8" }).addTo(travelMap);
          const mid = [(route.from[0] + route.to[0]) / 2, (route.from[1] + route.to[1]) / 2];
          L.marker(mid, {
            interactive: false,
            icon: L.divIcon({
              className: "hierarchy-mode-wrap",
              html: `<span class="hierarchy-mode-icon">${icon(route.mode === "plane" ? "plane" : ["train", "highspeed"].includes(route.mode) ? "train" : "route")}</span>`,
              iconSize: [26, 26],
              iconAnchor: [13, 13]
            })
          }).addTo(travelMap);
        });
      } else {
        const ordered = project.cities.map((city) => ({ city, center: positions.get(city.id) })).filter((entry) => entry.center);
        for (let index = 1; index < ordered.length; index += 1) {
          L.polyline([[ordered[index - 1].center.lat, ordered[index - 1].center.lng], [ordered[index].center.lat, ordered[index].center.lng]], { color: "#8ba39a", weight: 2, opacity: 0.65, dashArray: "4 7" }).addTo(travelMap);
        }
      }
      project.cities.forEach((city) => {
        const center = positions.get(city.id);
        if (!center) return;
        const cityMarker = L.marker([center.lat, center.lng], {
          icon: L.divIcon({
            className: "hierarchy-city-wrap",
            html: `<button class="hierarchy-city-label">${countryMarkHtml(city.country || "")}<span>${escapeHtml(city.name)}</span><small>${project.days.filter((day) => day.cityId === city.id).length} 天</small></button>`,
            iconSize: [110, 54],
            iconAnchor: [55, 44]
          }),
          title: city.name
        }).addTo(travelMap);
        cityMarker.on("click", () => {
          state.mapLevel = "city";
          state.mapCityId = city.id;
          state.mapDayId = null;
          saveState();
          render();
        });
      });
    }
    fitHierarchyMap(project);
    window.setTimeout(() => travelMap?.invalidateSize(), 80);
  }

  const routeColors = ["#c36019", "#137557", "#744499", "#2359a2", "#b83a5a"];
  let journeyMap;

  function parseMapLinkCoordinates(value) {
    const text = String(value || "").trim();
    const pair = (str, reverse = false) => {
      const match = str?.match(/^\s*(-?\d+(?:\.\d+)?)[, ]+(-?\d+(?:\.\d+)?)\s*$/);
      if (!match) return null;
      const lat = Number(match[reverse ? 2 : 1]);
      const lng = Number(match[reverse ? 1 : 2]);
      return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? {lat, lng} : null;
    };
    if (!/^https?:/i.test(text)) return pair(text);
    try {
      const url = new URL(text);
      const q = url.searchParams;
      const pin = decodeURIComponent(text).match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);
      const gis = url.pathname.match(/\/geo\/(-?[\d.]+,-?[\d.]+)/);
      return pair(q.get("coordinate")) || (pin && pair(pin[1]+","+pin[2]))
        || pair(q.get("pt")?.split(",").slice(0,2).join(","), true)
        || pair(q.get("position"), true) || pair(q.get("lonlat"), true)
        || pair(gis?.[1], true) || pair(q.get("query")) || pair(q.get("q"))
        || pair(q.get("ll"), /yandex/i.test(url.hostname));
    } catch { return null; }
  }

  function readableAddress(value) {
    if (!/^https?:/i.test(value)) return value || "";
    try { return new URL(value).searchParams.get("address") || "地图链接"; }
    catch { return ""; }
  }

  function journeyData(project) {
    const groups = buildCityGroups(project).map((group,index) => {
      const record = project.cities.find(c => c.id === group.id);
      const points = [];
      function add(title, address, link, lat, lng, type, date, time, devicePin) {
        const known = address && CURATED_PLACES.find(place=>place.address && normalizeSearch(place.address)===normalizeSearch(address));
        const pin = (devicePin && parseMapLinkCoordinates([lat,lng].join(","))) || parseMapLinkCoordinates(link) || parseMapLinkCoordinates(address)
          || parseMapLinkCoordinates([lat,lng].join(",")) || (known ? {lat:known.lat,lng:known.lng} : null);
        points.push({title, address:readableAddress(address), pin, type, date, time});
      }
      const hotel = group.accommodation;
      if (hotel) add(hotel.hotelName,hotel.address,"",hotel.lat,hotel.lng,"stay",null,null,hotel.devicePin);
      for (const {day} of group.days) {
        for (const item of day.items || []) {
          if (item.type !== "transport") add(item.title || item.location || TYPE_META[item.type]?.label, item.location,item.mapLink,item.lat,item.lng,item.type,day.date,item.time,item.devicePin);
        }
      }
      const center = parseMapLinkCoordinates([record?.lat,record?.lng].join(",")) || points.find(p=>p.pin)?.pin;
      const dates=[...new Set(group.days.map(d=>d.day.date).filter(Boolean))].sort();
      return {...group, dates, points, center, color:routeColors[index % routeColors.length]};
    });
    const legs = [...project.days].sort((a,b)=>(a.date||"").localeCompare(b.date||"")).flatMap(day=>
      day.items.flatMap(item=>(item.transportSegments||[]).map(seg=>({...seg,date:day.date}))));
    for(const leg of legs) for(const side of ["from","to"]){
      const name=leg[side]||"", city=leg[side+"City"];
      const key=normalizeSearch(name);
      const code=name.match(/\b[A-Z]{3}\b/)?.[0];
      const known=name && ((code && PLACES.find(p=>p.iata===code))||PLACES.find(p=>normalizeSearch(p.name)===key));
      const group=groups.find(g=>[g.city,project.cities.find(c=>c.id===g.id)?.canonicalName].filter(Boolean)
        .some(n=>[city,known?.city,name].filter(Boolean).some(v=>normalizeSearch(n)===normalizeSearch(v))))
        ||groups.filter(g=>g.city.length>1&&name.includes(g.city)).sort((a,b)=>b.city.length-a.city.length)[0];
      const pin=parseMapLinkCoordinates([leg[side+"Lat"],leg[side+"Lng"]].join(","))||parseMapLinkCoordinates(name)
        ||(known && parseMapLinkCoordinates([known.lat,known.lng].join(",")))||group?.points.find(p=>name&&normalizeSearch(p.title)===key)?.pin;
      leg[side+"Stop"]={group,pin};
      if(group&&pin){
        group.center ||= pin;
        if(!group.points.some(p=>p.title===name))group.points.push({title:name||group.city,address:"",pin,type:"transport"});
      }
    }
    return {groups,legs};
  }

  function renderJourneyPosterView(project) {
    const {groups} = journeyData(project);
    
    const countries = [...new Set(groups.map(g=>g.country).filter(Boolean))];
    return `<section class="atlas">
      <header><h2><b>${tripDays(project)} 天</b> ${escapeHtml(project.title)} · 行程地图</h2>
      <div><button class="button button-primary button-small" data-action="download-poster-png">${icon("download")} 下载当前地图</button>
      <button class="button button-ghost button-small" data-action="download-poster-svg">地图 SVG</button>
      <button class="button button-soft button-small" data-action="download-schedule">${icon("calendar")} 下载行程安排</button></div></header>
      <nav>${countries.map(c=>countryFlag(c)).join(" ")} <button data-region="-1">全程</button>${groups.map((g,i)=>`<button data-region="${i}">${escapeHtml(g.city)} · ${g.dates.length}天</button>`).join(" → ")}</nav>
      <nav class="day-picker" aria-label="按天查看"></nav><div class="map-note" role="status"></div><div class="atlas-stage"><div id="journey-map"></div><aside class="route-key"><span>✈ 航班 ┄┄</span>　陆路 ┄┄</aside></div>
      <div class="atlas-cards">${groups.map((g,i)=>{
        const indexes = g.days.map(d=>calendarDays(project.startDate,d.day.date));
        const photo = project.photos.find(p=>g.days.some(d=>d.day.id===p.dayId));
        return `<article style="--ink:${g.color}"><strong>${indexes.length ? "第 "+[...new Set([indexes[0],indexes.at(-1)])].join("–")+" 天" : "待安排"}</strong>
          ${photo ? `<img src="${attr(photo.src)}" alt="">` : ""}
          <h3><button data-region="${i}">${escapeHtml(g.city)}（${indexes.length}天）</button></h3>
          ${g.points.map((p,j)=>`<button class="atlas-place" data-region="${i}" data-place="${j}" ${p.pin?"":"disabled"}>${icon(TYPE_META[p.type]?.icon || "pin")}${escapeHtml(p.title)}${p.pin?"":" · 待定位"}</button>`).join("")}
        </article>`;
      }).join("")}</div></section>`;
  }

  function bindPosterZoomViewer() {
    const node = document.querySelector("#journey-map");
    if (!node || node._leaflet_id) return;
    const project = activeProject();
    const {groups,legs} = journeyData(project);
    const map = journeyMap = L.map(node,{zoomSnap:0.25,zoomAnimation:false,maxZoom:19,minZoom:1});
    L.tileLayer("./street/{z}/{x}/{y}.png?osm", {
      crossOrigin:"anonymous", attribution:'© OpenStreetMap contributors',maxZoom:19
    }).addTo(map);
    const layer = L.layerGroup().addTo(map);
    let selected = -1;
    const controls = node.closest(".atlas");
    const picker=controls.querySelector(".day-picker");
    const overview=[];
    for(const leg of legs){
      const from=leg.fromStop,to=leg.toStop;
      const same=from.group&&from.group===to.group;
      const a=same?from.pin:from.group?.center||from.pin;
      const b=same?to.pin:to.group?.center||to.pin;
      if(a&&b&&L.latLng(a).distanceTo(b)>1)overview.push({a,b,mode:leg.mode,leg});
    }
    const ordered=[...groups].filter(g=>g.center).sort((a,b)=>(a.dates[0]||"9999").localeCompare(b.dates[0]||"9999"));
    for(let i=1;i<ordered.length;i++){
      const a=ordered[i-1].center,b=ordered[i].center;
      if(!overview.some(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a)))overview.push({a,b,guide:true});
    }
    let routes=[];
    function show(index, place, date="") {
      selected = index;
      controls.querySelectorAll("nav [data-region]").forEach(btn=>btn.classList.toggle("current",Number(btn.dataset.region)===index));
      layer.clearLayers();
      const group = groups[index];
      const pins = new Map();
      function add(pin,title,address,color) {
        if (!pin) return;
        const key = [pin.lat,pin.lng].join(",");
        if (!pins.has(key)) pins.set(key,{pin,color,names:new Set(),addresses:new Set()});
        const entry = pins.get(key);
        entry.names.add(title);
        if (address) entry.addresses.add(address);
      }
      picker.replaceChildren();
      if(group)for(const [i,d] of ["",...group.dates].entries()){
        const button=document.createElement("button");
        button.textContent=i?"Day "+i+" · "+d.slice(5).replace("-","/"):"全部日期";
        button.classList.toggle("current",date===d);
        button.onclick=()=>show(index,null,d);
        picker.append(button);
      }
      node.dataset.scope=group?group.city+(date?"-"+date:""):"全程";
      const note=controls.querySelector(".map-note");
      note.textContent="";
      controls.querySelector(".route-key").textContent=group?"➤ 行程顺序":"✈ 航班　🚆 陆路　灰线 · 城市顺序";
      routes=[];
      if(group){
        const points=group.points.filter(p=>!date||p.date===date);
        points.forEach(p=>add(p.pin,p.title,p.address,group.color));
        for(const d of date?[date]:group.dates){
          const list=points.filter(p=>p.date===d&&p.pin).sort((a,b)=>(a.time||"99").localeCompare(b.time||"99"));
          list.slice(1).forEach((p,i)=>routes.push({a:list[i].pin,b:p.pin,local:true,color:group.color}));
        }
        if(!date)for(const {fromStop:a,toStop:b,mode} of legs)
          if(a.group===group&&b.group===group&&a.pin&&b.pin)routes.push({a:a.pin,b:b.pin,mode});
        const missing=points.filter(p=>!p.pin).length;
        if(!pins.size)note.textContent="暂无可定位的地点，请为安排补充地图坐标或带坐标的链接。";
        else if(missing)note.textContent=missing+" 个地点待定位，连线仅包含已定位地点。";
        if(!pins.size&&!date)add(group.center,group.city,"",group.color);
      }else{
        routes=overview;
        groups.forEach(g=>add(g.center,g.city,g.country,g.color));
        for(const r of overview)if(r.leg)for(const side of ["from","to"]){
          const pin=side==="from"?r.a:r.b;
          if(!pins.has([pin.lat,pin.lng].join(",")))add(pin,r.leg[side]||r.leg[side+"City"],"","#244480");
        }
        const missing=legs.length-overview.filter(r=>r.leg).length;
        if(missing)note.textContent=missing+" 段交通缺少不同的起终点，请在交通编辑中选择车站或机场。";
      }
      for (const entry of pins.values()) {
        const {pin,color,names,addresses} = entry;
        const label = [...names].join(" / ");
        entry.marker = L.marker(pin,{title:label,icon:L.divIcon({className:"atlas-pin",iconSize:[18,18],iconAnchor:[9,9],html:`<i style="background:${color}"></i>`})})
          .bindPopup(`<b>${escapeHtml(label)}</b><br>${escapeHtml([...addresses].join(" · "))}<br>${pin.lat.toFixed(6)}, ${pin.lng.toFixed(6)}`).addTo(layer);
      }
      const focus = group?.points[place];
      if (focus?.pin) {
        map.setView(focus.pin,16,{animate:false});
        pins.get([focus.pin.lat,focus.pin.lng].join(",")).marker.openPopup();
      } else if (pins.size) map.fitBounds([...pins.values()].map(p=>p.pin),{padding:[55,66],maxZoom:group?15:9,animate:false});
      else if(group?.center)map.setView(group.center,12);else map.setView([30,15],2);
      map.routePins = [...pins.values()];
      paint();
    }
    const overlay = document.createElementNS("http://www.w3.org/2000/svg","svg");
    overlay.classList.add("route-overlay");
    node.append(overlay);
    function paint() {
      const {x:w,y:h}=map.getSize();
      const xy = pin=>map.latLngToContainerPoint(pin);
      let svg="";
      const boxes=[];
      for (const {a,b,mode,local,guide,color:ink} of routes) {
        if (!a || !b) continue;
        const start=xy(a), end=xy(b), dx=end.x-start.x, dy=end.y-start.y;
        if (Math.hypot(dx,dy)<2) continue;
        const x=(start.x+end.x)/2, y=(start.y+end.y)/2;
        const color=ink||(guide?"#778698":mode==="plane"?"#cf6114":"#204d91");
        const angle=Math.atan2(dy,dx)*180/Math.PI;
        const symbol=local||guide?"➤":({plane:"✈",train:"🚆",highspeed:"🚄",longbus:"🚌",bus:"🚌",ferry:"⛴"})[mode] || "➤";
        svg+=`<path d="M${start.x} ${start.y} Q${x+dy*(local?0:.22)} ${y-dx*(local?0:.22)} ${end.x} ${end.y}" stroke="${color}" fill="none" stroke-width="2.2" stroke-dasharray="6 5"/>
        <text transform="translate(${x+dy*(local?0:.11)} ${y-dx*(local?0:.11)}) rotate(${symbol==="✈"||symbol==="➤"?angle:0})" fill="${color}" stroke="white" stroke-width="3" paint-order="stroke" font-size="${local||guide?15:24}" text-anchor="middle" dy="7">${symbol}</text>`;
      }
      const visible=(map.routePins||[]).map(p=>({...p,...xy(p.pin)})).filter(p=>p.x>=0&&p.y>=0&&p.x<=w&&p.y<=h);
      visible.forEach(({x,y,color})=>{
        boxes.push([x-10,y-10,x+10,y+10]);
        svg+=`<circle cx="${x}" cy="${y}" r="8" fill="${color}" stroke="white" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3" fill="white"/>`;
      });
      for (const {x,y,names,color} of visible) {
        const title=[...names][0] || "";
        const label=(title.length>22?title.slice(0,21)+"…":title)+(names.size>1?" +"+(names.size-1):"");
        const width=Array.from(label).reduce((w,ch)=>w+(/[\x00-\xff]/.test(ch)?8:14),16);
        for (const [l,t] of [[x+13,y-13],[x-width-13,y-13],[x-width/2,y-40],[x-width/2,y+14],[x+14,y+19],[x-width-14,y-46]]) {
          if(l<2||t<2||l+width>w||t+27>h||boxes.some(([a,b,c,d])=>l<c&&l+width>a&&t<d&&t+27>b)) continue;
          boxes.push([l,t,l+width,t+27]);
          svg+=`<rect x="${l}" y="${t}" width="${width}" height="26" rx="6" fill="white" fill-opacity=".94" stroke="${color}" stroke-opacity=".4"/><text x="${l+width/2}" y="${t+18}" font-size="14" font-weight="700" text-anchor="middle" fill="${color}">${escapeHtml(label)}</text>`;
          break;
        }
      }
      overlay.innerHTML=svg;
    }
    map.on("move zoom resize",paint);
    controls.querySelectorAll("[data-region]").forEach(btn=>btn.onclick=()=>{
      show(Number(btn.dataset.region),btn.dataset.place);
      node.scrollIntoView({block:"nearest"});
    });
    show(-1);
    fetch("./assets/world-countries.geojson").then(r=>r.json()).then(data=>{
      if (!node.isConnected) return;
      map.createPane("land").style.zIndex=150;
      L.geoJSON(data,{pane:"land",interactive:false,style:{color:"#b4c8b0",weight:1,fillColor:"#e6ecd6",fillOpacity:1}}).addTo(map);
    }).catch(()=>{});
  }
  async function downloadJourneyPoster(format="png") {
    const project=activeProject();
    const node=document.querySelector("#journey-map");
    if (!node) return;
    const rect=node.getBoundingClientRect();
    const scope=node.dataset.scope;
    const scale=1800/rect.width;
    const mapHeight=Math.round(rect.height*scale);
    const overlay=node.querySelector(".route-overlay").innerHTML;
    const land=node.querySelector(".leaflet-land-pane svg");
    const landBox=land?.getBoundingClientRect();
    const fallback=land ? `<g transform="translate(${landBox.left-rect.left-land.viewBox.baseVal.x} ${landBox.top-rect.top-land.viewBox.baseVal.y})">${land.innerHTML}</g>` : "";
    const images=await Promise.all([...node.querySelectorAll(".leaflet-tile")].map(async img=>{
      const box=img.getBoundingClientRect();
      if(box.right<rect.left||box.left>rect.right||box.bottom<rect.top||box.top>rect.bottom) return "";
      try { await Promise.race([img.decode(),new Promise(resolve=>setTimeout(resolve,3500))]); } catch { return ""; }
      if(!img.complete||!img.naturalWidth)return "";
      const tile=document.createElement("canvas");
      tile.width=img.naturalWidth;
      tile.height=img.naturalHeight;
      tile.getContext("2d").drawImage(img,0,0);
      const src=tile.toDataURL();
      return src.startsWith("data:image/")?`<image x="${box.left-rect.left}" y="${box.top-rect.top}" width="${box.width+.4}" height="${box.height+.4}" href="${src}"/>`:"";
    }));
    const height=mapHeight;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="${height}" viewBox="0 0 ${rect.width} ${rect.height}" font-family="Arial,PingFang SC,sans-serif"><rect width="100%" height="100%" fill="#dceef4"/>${fallback}${images.join("")}${overlay}
      <text x="10" y="${rect.height-8}" fill="#132951" stroke="white" stroke-width="3" paint-order="stroke" font-size="11">© OpenStreetMap contributors</text></svg>`;
    if(format==="svg") return downloadBlob(svg,safeFilename(project.title+"-"+scope)+"-地图.svg","image/svg+xml");
    const image=new Image();
    image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
    await image.decode();
    const canvas=document.createElement("canvas");
    canvas.width=1800;
    canvas.height=height;
    canvas.getContext("2d").drawImage(image,0,0);
    canvas.toBlob(blob=>blob && downloadBlob(blob,safeFilename(project.title+"-"+scope)+"-地图.png","image/png"));
  }

  function downloadSchedule(project){
    const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
    const rows=[];
    function wrap(text,x,size,color,bold=false){
      const font=(bold?"700 ":"400 ")+size+"px Arial, PingFang SC, sans-serif";
      ctx.font=font;
      let line="";
      for(const ch of String(text)){
        if(ctx.measureText(line+ch).width>1220-x){rows.push({line,x,font,color,size});line=""}
        line+=ch;
      }
      if(line)rows.push({line,x,font,color,size});
    }
    wrap(project.title+" · 行程安排",60,48,"#193561",true);
    wrap([project.startDate,project.endDate].join(" — "),60,27,"#567085");
    for(const day of [...project.days].sort((a,b)=>(a.date||"").localeCompare(b.date||""))){
      const city=project.cities.find(c=>c.id===day.cityId);
      const color=routeColors[(calendarDays(project.startDate,day.date)||1)%routeColors.length];
      wrap("Day "+tripDayLabel(project,day)+"    "+day.date+"    "+(city?.name||day.city||""),60,36,color,true);
      if(city?.accommodation?.hotelName)wrap("住宿 · "+city.accommodation.hotelName,90,25,"#54756c");
      if(!day.items.length)wrap("自由安排",90,28,"#657890");
      for(const item of [...day.items].sort((a,b)=>(a.time||"99").localeCompare(b.time||"99"))){
        if(item.transportSegments?.length){
          for(const leg of item.transportSegments)wrap([leg.startTime,TRANSPORT_MODES[leg.mode]||"交通",leg.from,"→",leg.to].filter(Boolean).join("   "),90,30,"#234471");
        }else{
          wrap([item.time,item.title||TYPE_META[item.type]?.label].filter(Boolean).join("    "),90,30,"#193561");
          if(item.location)wrap(readableAddress(item.location),110,24,"#567085");
        }
        if(item.notes)wrap(item.notes,110,24,"#567085");
      }
    }
    const h=120+rows.reduce((n,r)=>n+r.size+(r.size===36?60:21),0);
    const k=Math.min(1,14000/h,Math.sqrt(15000000/(1280*h)));
    canvas.width=Math.ceil(1280*k);canvas.height=Math.ceil(h*k);
    ctx.scale(k,k);ctx.fillStyle="#fffaf1";ctx.fillRect(0,0,1280,h);
    let y=50;
    for(const r of rows){
      if(r.size===36){y+=39;ctx.fillStyle=r.color+"19";ctx.fillRect(38,y-11,1204,68)}
      y+=r.size;ctx.fillStyle=r.color;ctx.font=r.font;ctx.fillText(r.line,r.x,y);y+=21;
    }
    canvas.toBlob(blob=>blob?downloadBlob(blob,safeFilename(project.title)+"-行程安排.png","image/png"):toast("图片生成失败，请重试","!"));
  }

  function countryFlag(name) {
    const regions=new Intl.DisplayNames(["zh-CN"],{type:"region"});
    for (let a=65;a<=90;a++) {
      for (let b=65;b<=90;b++) {
        const code=String.fromCharCode(a,b);
        if (regions.of(code)===name) return String.fromCodePoint(127397+a,127397+b);
      }
    }
    return "";
  }

  function expenseSummary(project,costs) {
    const groups=buildCityGroups(project);
    const countries=new Map();
    const totals=new Map();
    function bucket(name) {
      if(!countries.has(name)) countries.set(name,{dates:new Set(),rows:new Map(),sum:0});
      return countries.get(name);
    }
    groups.forEach(g=>g.days.forEach(({day})=>bucket(g.country||"未归属").dates.add(day.date)));
    for(const item of costs.items) {
      if(!item.actualCostCny) continue;
      const day=findItem(project,item.id)?.day;
      const group=groups.find(g=>item.isCityAccommodation ? g.id===item.cityId || g.city===item.stayCity : g.days.some(d=>d.day===day));
      const country=bucket(group?.country||day?.country||"未归属");
      const type=CATEGORY_META[item.type]?item.type:"other";
      if(!country.rows.has(type)) country.rows.set(type,{amount:0,names:[]});
      const row=country.rows.get(type);
      row.amount+=item.actualCostCny;
      row.names.push(item.title||item.location||"");
      country.sum+=item.actualCostCny;
      totals.set(type,(totals.get(type)||0)+item.actualCostCny);
    }
    const money=n=>n.toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2});
    const cells=n=>`<td>${money(n)}</td><td>${costs.actual?(100*n/costs.actual).toFixed(1):"0.0"}%</td>`;
    const label=t=>icon(TYPE_META[t].icon)+(t==="sight"?"门票 / 游玩":CATEGORY_META[t].label);
    return `<section class="expense-report"><h2>${tripDays(project)} 天旅行花费总结</h2><div><table>
      <thead><tr><th>国家 / 地区</th><th>项目分类</th><th>金额（元）</th><th>占比</th><th>备注</th></tr></thead>
      ${[...countries].map(([name,c],i)=>`<tbody style="--ink:${routeColors[i%routeColors.length]}"><tr><th rowspan="${c.rows.size+1}">${escapeHtml(name)}<br>${c.dates.size} 天<br><span style="font-size:30px">${countryFlag(name)}</span></th>${[...c.rows].map(([type,row])=>`<td>${label(type)}</td>${cells(row.amount)}<td>${escapeHtml(row.names.join("、"))}</td></tr><tr>`).join("")}<td>小计</td>${cells(c.sum)}<td></td></tr></tbody>`).join("")}
      <tfoot>${[...totals].map(([type,n])=>`<tr><td colspan="2">${label(type)}合计</td>${cells(n)}<td></td></tr>`).join("")}
      <tr><th colspan="2">总计</th>${cells(costs.actual)}<td>日均 ¥${money(costs.actual/Math.max(1,tripDays(project)))}</td></tr></tfoot></table></div></section>`;
  }
  function renderMapView(project) {
    const groups = buildCityGroups(project);
    if (state.mapLevel === "city" && !groups.some((group) => group.id === state.mapCityId)) state.mapLevel = "overview";
    if (state.mapLevel === "day" && !project.days.some((day) => day.id === state.mapDayId)) state.mapLevel = "city";
    const activeCity = groups.find((group) => group.id === state.mapCityId) || null;
    const activeMapDay = project.days.find((day) => day.id === state.mapDayId) || null;
    const provider = PROVIDERS[state.mapProvider] || PROVIDERS.yandex;
    const cityCenter = activeCity ? cityMapCenter(project, activeCity) : null;
    const dayEntries = activeMapDay ? groupMapMarkers(mapPoints(project).filter((entry) => entry.day.id === activeMapDay.id)) : [];
    const mapAnchor = state.mapLevel === "day" && dayEntries.length
      ? { title: dayEntries[0].pointName, location: dayEntries[0].pointName, lat: dayEntries[0].lat, lng: dayEntries[0].lng, country: activeCity?.country || "" }
      : cityCenter
        ? { title: activeCity?.city, location: activeCity?.city, lat: cityCenter.lat, lng: cityCenter.lng, country: activeCity?.country || "" }
        : { title: project.destination, location: project.destination };
    const externalUrl = provider.build(mapAnchor);
    const overviewCities = groups.map((group) => ({
      ...group,
      center: cityMapCenter(project, group),
      stay: group.accommodation,
      markerCount: entriesForCity(project, group).length
    }));

    return `
      <div class="map-view hierarchy-map-view">
        <div class="map-toolbar">
          <div class="map-toolbar-title">
            <h2>旅行路线总览</h2>
            <p>先看城市之间的行动路线，再点击城市查看地点，最后按天查看城内动线。</p>
          </div>
        </div>

        <div class="hierarchy-map-grid">
          <div class="hierarchy-map-card">
            <div id="hierarchyMap" class="hierarchy-map" aria-label="分层旅行路线地图"></div>
            <div class="hierarchy-map-legend">
              <span class="legend-title">${icon("map")} ${state.mapLevel === "overview" ? "城市路线" : state.mapLevel === "city" ? "城市地点" : "单日路线"}</span>
              ${state.mapLevel === "city" ? `<span><i style="background:#8b73a7"></i>酒店</span><span><i style="background:#5f9272"></i>景点</span><span><i style="background:#d66f4d"></i>餐饮</span><span><i style="background:#c4943f"></i>购物</span>` : ""}
            </div>
            <div class="map-zoom">
              <button type="button" data-action="map-zoom-in" aria-label="放大">＋</button>
              <span id="mapZoomLabel">Z5</span>
              <button type="button" data-action="map-zoom-out" aria-label="缩小">−</button>
            </div>
            <button class="hierarchy-fit-button map-icon-button" data-action="fit-map" title="回到当前层级完整范围">${icon("locate")}</button>
          </div>

          <aside class="content-card hierarchy-map-side">
            <div class="hierarchy-breadcrumbs">
              <button data-action="map-back-overview" class="${state.mapLevel === "overview" ? "active" : ""}">${icon("map")} 全程</button>
              ${activeCity ? `<span>›</span><button data-action="map-open-city" data-city-id="${attr(activeCity.id)}" class="${state.mapLevel === "city" ? "active" : ""}">${escapeHtml(activeCity.city)}</button>` : ""}
              ${activeMapDay ? `<span>›</span><button class="active" data-action="map-open-day" data-day-id="${attr(activeMapDay.id)}">${formatDate(activeMapDay.date)}</button>` : ""}
            </div>

            ${state.mapLevel === "overview" ? `
              <div class="hierarchy-side-heading"><span>TRAVEL CITIES</span><h3>行程城市</h3></div>
              <div class="hierarchy-city-list">
                ${overviewCities.length ? overviewCities.map((city, index) => `
                  <button class="hierarchy-city-row" data-action="map-open-city" data-city-id="${attr(city.id)}">
                    <b>${index + 1}</b>
                    <span>${countryMarkHtml(city.country || "")}<strong>${escapeHtml(city.city)}</strong><small>${city.days.length} 天 · ${city.markerCount} 个地点${city.stay ? ` · ${escapeHtml(city.stay.hotelName)}` : ""}</small></span>
                    <em>${city.center ? icon("chevron") : "暂无坐标"}</em>
                  </button>
                `).join("") : '<div class="empty-state"><div><strong>还没有城市</strong><p>先在行程中添加城市和地点。</p></div></div>'}
              </div>
            ` : state.mapLevel === "city" && activeCity ? `
              <div class="hierarchy-side-heading"><span>${escapeHtml(activeCity.country || "CITY")}</span><h3>${escapeHtml(activeCity.city)}</h3><p>${activeCity.days.length} 个日期 · ${entriesForCity(project, activeCity).length} 个坐标地点</p></div>
              <button class="map-stay-summary" data-action="edit-accommodation" data-city-id="${attr(activeCity.id)}">${icon("stay")}<span><small>住宿</small><strong>${escapeHtml(activeCity.stay?.hotelName || "尚未记录酒店")}</strong></span></button>
              <div class="hierarchy-day-list">
                ${activeCity.days.length ? activeCity.days.map(({ day }) => `
                  <button class="hierarchy-day-row" data-action="map-open-day" data-day-id="${attr(day.id)}">
                    <span class="day-date"><strong>${dayNumber(day.date)}</strong><span>${monthShort(day.date)}</span></span>
                    <span><strong>${escapeHtml(day.title)}</strong><small>${day.items.length} 项安排 · ${escapeHtml(day.city)}</small></span>
                    ${icon("chevron")}
                  </button>
                `).join("") : '<div class="empty-state"><div><strong>这个城市还没有日期</strong><p>先在行程中为城市添加日期。</p></div></div>'}
              </div>
            ` : activeMapDay ? `
              <div class="hierarchy-side-heading"><span>${formatFullDate(activeMapDay.date)}</span><h3>${escapeHtml(activeMapDay.title)}</h3><p>${escapeHtml(activeMapDay.city)} · 按行程顺序连接</p></div>
              <div class="hierarchy-day-route">
                ${activeMapDay.items.length ? activeMapDay.items.map((item, index) => {
                  const point = dayEntries.find((entry) => entry.item.id === item.id || entry.entries?.some((nested) => nested.item.id === item.id));
                  return `<div class="hierarchy-route-row"><b>${item.time || index + 1}</b><span style="--point-color:${point ? markerColorForPoint(point) : "#879890"}">${icon(TYPE_META[item.type]?.icon || "pin")}</span><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.arrivalNavigation?.transportMode || item.location || "")}</small></div></div>`;
                }).join("") : '<div class="empty-state"><div><strong>这一天还没有地点</strong></div></div>'}
              </div>
            ` : ""}

          </aside>
        </div>
      </div>
    `;
  }

  function renderBudgetView(project) {
    const costs = projectCosts(project);
    const categories = categoryCosts(project);
    const maxCategory = Math.max(...Object.values(categories), 1);
    const budgetPercent = project.budget ? Math.min(100, Math.round(costs.actual / Number(project.budget) * 100)) : 0;
    const diff = costs.actual - costs.planned;
    const currencyRows = Object.values(costs.byCurrency).sort((a, b) => Number(b.actualCny || 0) - Number(a.actualCny || 0));
    const expenseItems = costs.items
      .filter((item) => item.costParts?.length)
      .map((item) => {
        if (item.isCityAccommodation) {
          return { day: { date: item.checkInDate, city: item.stayCity || "住宿" }, item };
        }
        return { day: findItem(project, item.id)?.day || { date: "", city: "" }, item };
      });

    return `
      <div class="budget-layout">
        <article class="budget-overview-card">
          <div class="budget-eyebrow">TRAVEL BUDGET</div>
          <div class="budget-total">${formatMoney(costs.actual, "CNY")}<small>折算人民币</small></div>
          <div class="budget-sub">预算 ${formatMoney(project.budget, project.currency)} · ${expenseItems.length} 笔花费 · ${currencyRows.length} 种币种</div>
          <div class="budget-progress"><span style="width:${budgetPercent}%"></span></div>
          <div class="budget-scale"><span>已使用 ${budgetPercent}%</span><span>剩余 ${formatMoney(Math.max(0, Number(project.budget || 0) - costs.actual), "CNY")}</span></div>
          <div class="currency-totals">
            <div class="currency-totals-title">分币种汇总</div>
            ${currencyRows.length ? currencyRows.map((row) => `
              <div class="currency-total-row">
                <span class="currency-code">${escapeHtml(row.currency)}</span>
                <span class="currency-name">${escapeHtml(CURRENCY_META[row.currency]?.label || "其他币种")}</span>
                <strong>${formatMoney(row.actual, row.currency)}</strong>
                <small>${row.currency === "CNY" ? "人民币" : `≈ ${formatMoney(row.actualCny, "CNY")}`}</small>
              </div>
            `).join("") : '<div class="currency-empty">还没有记录价格</div>'}
          </div>
          <div class="budget-note">
            <span class="budget-note-icon">${icon("sparkles")}</span>
            <p>${diff > 0 ? `实际花费比计划多 ${formatMoney(diff, "CNY")}。` : `实际花费比计划节省 ${formatMoney(Math.abs(diff), "CNY")}。`} 外币金额按记录时汇率折算，离线时使用参考汇率。</p>
          </div>
        </article>

        <article class="content-card category-card">
          <div class="timeline-head">
            <div>
              <h3 class="section-title">分类花销</h3>
              <p class="card-subtitle">所有币种统一折算为人民币后汇总</p>
            </div>
          </div>
          <div class="category-list">
            ${Object.entries(CATEGORY_META).map(([key, meta]) => {
              const amount = categories[key] || 0;
              return `
                <div class="category-row">
                  <span class="category-name"><span class="category-swatch" style="background:${meta.color}"></span>${meta.label}</span>
                  <span class="category-track"><span class="category-fill" style="width:${(amount / maxCategory * 100).toFixed(1)}%;background:${meta.color}"></span></span>
                  <span class="category-amount">${formatMoney(amount, "CNY")}</span>
                </div>
              `;
            }).join("")}
          </div>
        </article>

        <article class="content-card budget-table-card">
          <div class="budget-table-head">
            <div>
              <h3 class="section-title">花费明细</h3>
              <p class="card-subtitle">保留原币金额，同时展示人民币折算结果</p>
            </div>
            <span class="meta-chip">${icon("wallet")} 共 ${expenseItems.length} 笔</span>
          </div>
          ${expenseItems.length ? `
            <div class="expense-table-wrap">
              <table class="expense-table">
                <thead><tr><th>行程 / 日期</th><th>分类</th><th>原币金额</th><th>折合人民币</th></tr></thead>
                <tbody>
                  ${expenseItems.map(({ day, item }) => {
                    const meta = CATEGORY_META[item.type] || CATEGORY_META.other;
                    const title = item.title || item.location || "未命名花费";
                    const original = formatCostParts(item.costParts, Number(item.actualCost || 0) > 0);
                    const cny = Number(item.actualCostCny || item.plannedCostCny || 0);
                    return `
                      <tr>
                        <td><strong>${escapeHtml(title)}</strong><br><span class="text-muted">${formatDate(day.date)} · ${escapeHtml(day.city)}</span></td>
                        <td><span class="expense-type"><span class="expense-type-dot" style="background:${meta.color}"></span>${meta.label}</span></td>
                        <td>${escapeHtml(original)}</td>
                        <td><span class="cost-main">${formatMoney(cny, "CNY")}</span></td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>
          ` : `<div class="empty-state" style="margin:20px"><div><div class="empty-state-icon">${icon("wallet")}</div><strong>还没有记录花费</strong><p>在景点、购物、交通或住宿记录中填写价格，并选择对应币种。</p></div></div>`}
        </article>
        ${expenseSummary(project,costs)}
      </div>
    `;
  }

  function renderGalleryView(project) {
    const filter = state.photoFilter || "all";
    const filteredPhotos = filter === "all"
      ? project.photos
      : project.photos.filter((photo) => photo.dayId === filter);
    const dayById = Object.fromEntries(project.days.map((day) => [day.id, day]));

    return `
      <div class="gallery-view">
        <div class="gallery-head">
          <div class="gallery-title">
            <h2>旅途中的光</h2>
            <p>${project.photos.length} 张照片 · 上传后会压缩并保存在当前浏览器</p>
          </div>
          <div class="gallery-filters">
            <button class="filter-chip ${filter === "all" ? "active" : ""}" data-action="photo-filter" data-filter="all">全部</button>
            ${project.days.map((day, index) => `
              <button class="filter-chip ${filter === day.id ? "active" : ""}" data-action="photo-filter" data-filter="${attr(day.id)}">DAY ${tripDayLabel(project, day)} · ${escapeHtml(day.city)}</button>
            `).join("")}
          </div>
        </div>

        <label class="upload-zone" id="uploadZone" for="photoInput">
          <span class="upload-icon">${icon("upload")}</span>
          <span class="upload-copy">
            <strong>把今天拍下的照片放进来</strong>
            <p>点击选择，或直接拖拽 JPG / PNG / WEBP · 会归入 ${escapeHtml(activeDay()?.city || "当前行程")}</p>
          </span>
          <span class="button button-primary button-small" style="margin-left:auto">${icon("camera")} 上传照片</span>
          <input id="photoInput" type="file" accept="image/*" multiple hidden>
        </label>

        ${filteredPhotos.length ? `
          <div class="photo-grid">
            ${filteredPhotos.map((photo) => {
              const day = dayById[photo.dayId] || {};
              return `
                <article class="photo-card">
                  <img src="${attr(photo.src)}" alt="${attr(photo.caption || "旅行照片")}" loading="lazy">
                  <div class="photo-actions">
                    <button class="photo-action" data-action="edit-photo" data-photo-id="${attr(photo.id)}" title="编辑说明" aria-label="编辑说明">${icon("edit")}</button>
                    <button class="photo-action" data-action="delete-photo" data-photo-id="${attr(photo.id)}" title="删除照片" aria-label="删除照片">${icon("trash")}</button>
                  </div>
                  <div class="photo-info">
                    <strong class="inline-editable" data-inline-edit data-scope="photo" data-id="${attr(photo.id)}" data-field="caption" title="双击编辑照片说明">${escapeHtml(photo.caption || "未命名旅行片段")}</strong>
                    <small>${day.date ? `${formatDate(day.date)} · ${escapeHtml(day.city)}` : "旅行相册"}</small>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <div>
              <div class="empty-state-icon">${icon("image")}</div>
              <strong>这一段还没有照片</strong>
              <p>上传真实照片，或切换其他日期查看已保存的旅行片段。</p>
            </div>
          </div>
        `}
      </div>
    `;
  }

  function renderMemoryView(project) {
    const costs = projectCosts(project);
    const allPhotos = project.photos || [];
    const photoSlots = [...allPhotos];
    const dayById = Object.fromEntries(project.days.map((day) => [day.id, day]));
    const uniqueCities = buildCityGroups(project).length;
    const completedItems = costs.items.filter(itemIsDone).length;
    const memoryPhotos = photoSlots.slice(0, 5);
    const status = tripStatusMeta(project.status);
    const openingText = project.status === "planning"
      ? "旅程尚未开始。这里会随着你的每一次修改，慢慢长成一份属于你的回忆。"
      : `从 ${formatDate(project.startDate, { year: "numeric" })} 出发，到 ${formatDate(project.endDate, { year: "numeric" })} 回家，我们把 ${tripDays(project)} 天过成了一段可以反复翻阅的故事。`;

    return `
      <div class="memory-view">
        <div class="memory-actions">
          <span class="tab-hint">${icon("sparkles")} 由当前项目实时生成</span>
          <button class="button button-ghost button-small" data-action="copy-memory">${icon("copy")} 复制自媒体文案</button>
          <button class="button button-ghost button-small" data-action="print-memory">${icon("download")} 打印 / 另存为 PDF</button>
          <button class="button button-primary button-small" data-action="download-memory">${icon("download")} 下载回忆册</button>
        </div>

        <article class="memory-canvas" id="memoryCanvas">
          <header class="memory-cover">
            <img src="${attr(projectCover(project))}" alt="${attr(project.title)}">
            <span class="memory-cover-label">MY TRAVEL MEMORY · ${escapeHtml(formatRange(project.startDate, project.endDate))}</span>
            <h2 class="inline-editable" data-inline-edit data-scope="project" data-id="${attr(project.id)}" data-field="title" title="双击编辑旅行名称">${escapeHtml(project.title)}</h2>
            <div class="memory-cover-meta">
              <span>${escapeHtml(project.destination)}</span>
              <span>${tripDays(project)} DAYS</span>
              <span>${escapeHtml(project.subtitle || "")}</span>
            </div>
            <span class="memory-cover-stamp">MADE WITH MY TRAVEL MAP</span>
          </header>

          <section class="memory-section">
            <div class="memory-section-head">
              <div>
                <div class="memory-kicker">THE JOURNEY AT A GLANCE</div>
                <h3>这一程，被好好记住了</h3>
              </div>
              <p>${escapeHtml(openingText)}</p>
            </div>
            <div class="memory-stats">
              <div class="memory-stat"><strong>${tripDays(project)}<small>天</small></strong><span>旅行时长</span></div>
              <div class="memory-stat"><strong>${uniqueCities}<small>座</small></strong><span>走过的城市</span></div>
              <div class="memory-stat"><strong>${costs.items.length}<small>项</small></strong><span>行程与体验</span></div>
              <div class="memory-stat"><strong>${allPhotos.length}<small>张</small></strong><span>留下的照片</span></div>
            </div>
          </section>

          <section class="memory-section">
            <div class="memory-section-head">
              <div>
                <div class="memory-kicker">DAY BY DAY</div>
                <h3>每一天，都有它的天气</h3>
              </div>
              <p>${completedItems} 项行程已完成 · ${tripDays(project)} 个旅行日期。</p>
            </div>
            <div class="memory-days">
              ${project.days.map((day, index) => {
                const dayPhoto = allPhotos.find((photo) => photo.dayId === day.id);
                const highlights = day.items.filter((item) => item.type !== "stay" && item.type !== "transport").slice(0, 4);
                return `
                  <article class="memory-day">
                    <div class="memory-day-date"><strong>${tripDayLabel(project, day)}</strong><span>${formatFullDate(day.date)}</span></div>
                    <div class="memory-day-copy">
                      <h4>${escapeHtml(day.title)}</h4>
                      <p>${escapeHtml(day.summary || day.items.map((item) => item.title).join(" · ") || "这一天还没有写下故事。")}</p>
                      <div class="memory-day-stops">
                        ${highlights.map((item) => `<span class="memory-stop-chip">${escapeHtml(item.title)}</span>`).join("")}
                      </div>
                    </div>
                    <div class="memory-day-photo">${dayPhoto ? `<img src="${attr(dayPhoto.src)}" alt="${attr(dayPhoto.caption || day.title)}" loading="lazy">` : ""}</div>
                  </article>
                `;
              }).join("")}
            </div>
          </section>

          ${memoryPhotos.length ? `
            <section class="memory-section">
              <div class="memory-section-head">
                <div>
                  <div class="memory-kicker">PHOTO NOTES</div>
                  <h3>光线替我们记住了</h3>
                </div>
                <p>照片会随着旅途持续增加，最终可以一起下载进回忆册。</p>
              </div>
              <div class="memory-photo-grid">
                ${memoryPhotos.map((photo) => `
                  <figure class="memory-photo" style="margin:0">
                    <img src="${attr(photo.src)}" alt="${attr(photo.caption || "旅行照片")}" loading="lazy">
                    <figcaption>${escapeHtml(photo.caption || "")}</figcaption>
                  </figure>
                `).join("")}
              </div>
            </section>
          ` : ""}



          <footer class="memory-footer">
            <strong>My Travel Map</strong>
            <span>${status.label} · 把世界收进自己的地图</span>
          </footer>
        </article>
      </div>
    `;
  }

  function modalHeader(title, description = "", kicker = "") {
    return `
      <header class="modal-header">
        <div class="modal-title-group">
          ${kicker ? `<small>${escapeHtml(kicker)}</small>` : ""}
          <h2>${escapeHtml(title)}</h2>
          ${description ? `<p>${escapeHtml(description)}</p>` : ""}
        </div>
        <button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button>
      </header>
    `;
  }

  function openModal(content, size = "") {
    const root = $("#modalRoot");
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal ${size}" role="dialog" aria-modal="true">${content}</section></div>`;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => {
      if (root.contains(document.activeElement)) return;
      const focusTarget = root.querySelector('input:not([type="hidden"]):not([type="radio"]):not([disabled]), select:not([disabled]), textarea:not([disabled])') ||
        root.querySelector('.modal-body button:not([disabled]), .modal-footer button:not([disabled])');
      focusTarget?.focus();
    }, 30);
  }

  function closeModal() {
    hidePlaceSuggestions();
    $("#modalRoot").innerHTML = "";
    document.body.style.overflow = "";
  }

  function typeOptions(selected = "sight") {
    return Object.entries(TYPE_META).map(([key, meta]) => `<option value="${key}" ${selected === key ? "selected" : ""}>${meta.label}</option>`).join("");
  }

  function themeOptions(selected = "forest") {
    return Object.entries(THEMES).map(([key, theme]) => `<option value="${key}" ${selected === key ? "selected" : ""}>${theme.title}</option>`).join("");
  }

  function statusOptions(selected = "planned") {
    const statuses = { planned: "待进行", done: "已完成", changed: "有变化", missed: "未成行" };
    return Object.entries(statuses).map(([key, label]) => `<option value="${key}" ${selected === key ? "selected" : ""}>${label}</option>`).join("");
  }

  function openCountryCoverModal(projectId) {
    const project = state.projects.find((entry) => entry.id === projectId) || activeProject();
    if (!project) return;
    const countries = [...new Set((project.cities || []).map((city) => city.country).filter(Boolean))];
    if (!countries.length) countries.push(projectCoverCountry(project));
    const activeCountry = projectCoverCountry(project);
    openModal(`
      ${modalHeader("选择旅行封面地标", "多国家旅行可以任选一个国家作为左侧项目卡片封面。", "COUNTRY COVER")}
      <div class="modal-body">
        <div class="country-cover-grid">
          ${countries.map((country) => `
            <button class="country-cover-card ${country === activeCountry ? "active" : ""}" data-action="select-country-cover" data-project-id="${attr(project.id)}" data-country="${attr(country)}">
              ${countryMarkHtml(country)}
              <strong>${escapeHtml(country)}</strong>
              <small>${escapeHtml(countryMarkData(country).label)}</small>
              ${country === activeCountry ? `<span>${icon("check")} 当前封面</span>` : ""}
            </button>
          `).join("")}
        </div>
      </div>
      <div class="modal-footer"><button class="button button-ghost" type="button" data-action="close-modal">关闭</button></div>
    `);
  }

  function openNewProjectModal() {
    const start = addDays(todayString(), 30);
    const end = addDays(start, 4);
    openModal(`
      ${modalHeader("开启下一段旅程", "先建立一个旅行项目，行程和花销之后都可以继续补充。", "NEW JOURNEY")}
      <form data-form="new-project">
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field full">
              <label>旅行项目名称 <span>*</span></label>
              <input class="form-control" name="title" required placeholder="例如：江南五日游" value="">
            </div>
            <div class="form-field">
              <label>目的地 <span>*</span></label>
              <input class="form-control" name="destination" required data-place-autocomplete="project-destination" data-place-filter="city" autocomplete="off" placeholder="例如：杭州 / 苏州 / 上海">
              <div class="form-help">按游览顺序填写城市，多个城市用“/”分隔。重名时可在城市前加国家，如“法国 巴黎”。</div>
            </div>
            <div class="form-field">
              <label>同行人数</label>
              <input class="form-control" name="travelers" type="number" min="1" max="30" value="1">
            </div>
            <div class="form-field">
              <label>出发日期 <span>*</span></label>
              <input class="form-control" name="startDate" type="date" required value="${start}">
            </div>
            <div class="form-field">
              <label>结束日期 <span>*</span></label>
              <input class="form-control" name="endDate" type="date" required value="${end}">
            </div>
            <div class="form-field">
              <label>总预算（人民币）</label>
              <input class="form-control" name="budget" type="number" min="0" step="0.01" value="20000.00">
            </div>
            <div class="form-field">
              <label>旅行配色</label>
              <select class="form-control" name="theme">${themeOptions("forest")}</select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <span class="footer-hint">系统会按日期自动生成每日行程</span>
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button button-primary" type="submit">${icon("plus")} 创建旅行</button>
        </div>
      </form>
    `);
  }

  function openEditProjectModal() {
    const project = activeProject();
    if (!project) return;
    openModal(`
      ${modalHeader("编辑旅行项目", "调整旅程信息、预算或当前状态。", "TRIP SETTINGS")}
      <form data-form="edit-project">
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field full">
              <label>旅行项目名称 <span>*</span></label>
              <input class="form-control" name="title" required value="${attr(project.title)}">
            </div>
            <div class="form-field">
              <label>目的地 <span>*</span></label>
              <input class="form-control" name="destination" required data-place-autocomplete="project-destination" data-place-filter="city" autocomplete="off" value="${attr(project.destination)}">
            </div>
            <div class="form-field">
              <label>同行人数</label>
              <input class="form-control" name="travelers" type="number" min="1" max="30" value="${attr(project.travelers || 1)}">
            </div>
            <div class="form-field">
              <label>出发日期</label>
              <input class="form-control" name="startDate" type="date" required value="${attr(project.startDate)}">
            </div>
            <div class="form-field">
              <label>结束日期</label>
              <input class="form-control" name="endDate" type="date" required value="${attr(project.endDate)}">
            </div>
            <div class="form-field">
              <label>总预算（人民币）</label>
              <input class="form-control" name="budget" type="number" min="0" step="0.01" value="${attr(project.budget)}">
            </div>
            <div class="form-field">
              <label>旅行状态</label>
              <select class="form-control" name="status">
                <option value="planning" ${project.status === "planning" ? "selected" : ""}>计划中</option>
                <option value="live" ${project.status === "live" ? "selected" : ""}>旅行进行中</option>
                <option value="memory" ${project.status === "memory" ? "selected" : ""}>已结束 / 回忆已生成</option>
              </select>
            </div>
            <div class="form-field">
              <label>旅行配色</label>
              <select class="form-control" name="theme">${themeOptions(currentThemeId(project))}</select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="button button-danger" type="button" data-action="delete-project" data-project-id="${attr(project.id)}">${icon("trash")} 删除项目</button>
          <span class="footer-hint"></span>
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button button-primary" type="submit">保存修改</button>
        </div>
      </form>
    `);
  }

  const TRANSPORT_MODES = {
    plane: "飞机",
    train: "火车",
    highspeed: "高铁",
    longbus: "长途汽车",
    ferry: "轮渡",
    navigation: "导航",
    metro: "地铁",
    bus: "公交",
    taxi: "打车",
    walk: "步行",
    drive: "自驾",
    other: "其他"
  };

  const SELECTABLE_TRANSPORT_MODES = ["plane", "train", "highspeed", "longbus", "ferry", "navigation", "other"];
  const SCHEDULED_TRANSPORT_MODES = new Set(["plane", "train", "highspeed", "longbus", "ferry"]);
  const LOCAL_TRANSPORT_MODES = new Set(["navigation", "other", "metro", "bus", "taxi", "walk", "drive"]);

  const COUNTRY_CURRENCIES = {
    "中国":"CNY", "日本":"JPY", "韩国":"KRW", "新加坡":"SGD", "泰国":"THB", "马来西亚":"MYR", "印度尼西亚":"IDR", "菲律宾":"PHP", "越南":"VND", "柬埔寨":"KHR", "缅甸":"MMR", "印度":"INR", "阿联酋":"AED", "卡塔尔":"QAR", "沙特阿拉伯":"SAR", "土耳其":"TRY", "以色列":"ILS",
    "俄罗斯":"RUB", "英国":"GBP", "法国":"EUR", "德国":"EUR", "意大利":"EUR", "西班牙":"EUR", "葡萄牙":"EUR", "荷兰":"EUR", "比利时":"EUR", "奥地利":"EUR", "希腊":"EUR", "爱尔兰":"EUR", "芬兰":"EUR", "瑞士":"CHF", "捷克":"CZK", "匈牙利":"HUF", "波兰":"PLN", "丹麦":"DKK", "瑞典":"SEK", "挪威":"NOK", "冰岛":"ISK",
    "美国":"USD", "加拿大":"CAD", "墨西哥":"MXN", "澳大利亚":"AUD", "新西兰":"NZD", "埃及":"EGP", "南非":"ZAR", "肯尼亚":"KES", "摩洛哥":"MAD", "巴西":"BRL", "阿根廷":"ARS", "秘鲁":"PEN", "智利":"CLP", "哥伦比亚":"COP",
    "China":"CNY", "Japan":"JPY", "South Korea":"KRW", "Singapore":"SGD", "Thailand":"THB", "Malaysia":"MYR", "Indonesia":"IDR", "Philippines":"PHP", "Vietnam":"VND", "India":"INR", "Russia":"RUB", "Turkey":"TRY", "Israel":"ILS", "United Arab Emirates":"AED", "Qatar":"QAR", "Saudi Arabia":"SAR", "Egypt":"EGP", "South Africa":"ZAR", "Kenya":"KES", "Morocco":"MAD", "Brazil":"BRL", "Argentina":"ARS", "Peru":"PEN", "Chile":"CLP", "Colombia":"COP", "United Kingdom":"GBP", "France":"EUR", "Germany":"EUR", "Italy":"EUR", "Spain":"EUR", "Portugal":"EUR", "Netherlands":"EUR", "Belgium":"EUR", "Austria":"EUR", "Greece":"EUR", "Ireland":"EUR", "Finland":"EUR", "Switzerland":"CHF", "Czech Republic":"CZK", "Hungary":"HUF", "Poland":"PLN", "Denmark":"DKK", "Sweden":"SEK", "Norway":"NOK", "Iceland":"ISK", "United States":"USD", "Canada":"CAD", "Mexico":"MXN", "Australia":"AUD", "New Zealand":"NZD"
  };

  const CURRENCY_META = {
    CNY: { label: "人民币", symbol: "¥" },
    USD: { label: "美元", symbol: "$" },
    EUR: { label: "欧元", symbol: "€" },
    GBP: { label: "英镑", symbol: "£" },
    JPY: { label: "日元", symbol: "¥" },
    KRW: { label: "韩元", symbol: "₩" },
    RUB: { label: "俄罗斯卢布", symbol: "₽" },
    HKD: { label: "港币", symbol: "HK$" },
    TWD: { label: "新台币", symbol: "NT$" },
    SGD: { label: "新加坡元", symbol: "S$" },
    THB: { label: "泰铢", symbol: "฿" },
    VND: { label: "越南盾", symbol: "₫" },
    MYR: { label: "马来西亚林吉特", symbol: "RM" },
    IDR: { label: "印尼盾", symbol: "Rp" },
    PHP: { label: "菲律宾比索", symbol: "₱" },
    INR: { label: "印度卢比", symbol: "₹" },
    AED: { label: "阿联酋迪拉姆", symbol: "د.إ" },
    SAR: { label: "沙特里亚尔", symbol: "﷼" },
    QAR: { label: "卡塔尔里亚尔", symbol: "ر.ق" },
    TRY: { label: "土耳其里拉", symbol: "₺" },
    ILS: { label: "以色列新谢克尔", symbol: "₪" },
    CHF: { label: "瑞士法郎", symbol: "CHF" },
    NOK: { label: "挪威克朗", symbol: "kr" },
    SEK: { label: "瑞典克朗", symbol: "kr" },
    DKK: { label: "丹麦克朗", symbol: "kr" },
    ISK: { label: "冰岛克朗", symbol: "kr" },
    CZK: { label: "捷克克朗", symbol: "Kč" },
    HUF: { label: "匈牙利福林", symbol: "Ft" },
    PLN: { label: "波兰兹罗提", symbol: "zł" },
    AUD: { label: "澳大利亚元", symbol: "A$" },
    NZD: { label: "新西兰元", symbol: "NZ$" },
    CAD: { label: "加拿大元", symbol: "C$" },
    MXN: { label: "墨西哥比索", symbol: "MX$" },
    BRL: { label: "巴西雷亚尔", symbol: "R$" },
    ARS: { label: "阿根廷比索", symbol: "AR$" },
    CLP: { label: "智利比索", symbol: "CL$" },
    PEN: { label: "秘鲁索尔", symbol: "S/" },
    COP: { label: "哥伦比亚比索", symbol: "COL$" },
    ZAR: { label: "南非兰特", symbol: "R" },
    EGP: { label: "埃及镑", symbol: "E£" },
    MAD: { label: "摩洛哥迪拉姆", symbol: "DH" },
    KES: { label: "肯尼亚先令", symbol: "KSh" },
    KHR: { label: "柬埔寨瑞尔", symbol: "៛" },
    MMR: { label: "缅甸元", symbol: "K" }
  };
  const CURRENCY_CODES = Object.keys(CURRENCY_META);

  function normalizeCurrency(value, fallback = "CNY") {
    const code = String(value || "").trim().toUpperCase();
    if (CURRENCY_META[code]) return code;
    return CURRENCY_META[String(fallback || "").toUpperCase()] ? String(fallback).toUpperCase() : "CNY";
  }

  function currencyOptions(selected = "CNY") {
    const active = normalizeCurrency(selected);
    return CURRENCY_CODES.map((code) => `<option value="${code}" ${code === active ? "selected" : ""}>${code} · ${CURRENCY_META[code].label}</option>`).join("");
  }

  function currencyLabel(code) {
    const normalized = normalizeCurrency(code);
    return `${normalized} · ${CURRENCY_META[normalized].label}`;
  }

  function fallbackCnyRate(currency) {
    const code = normalizeCurrency(currency);
    if (code === "CNY") return 1;
    return Number(FALLBACK_CNY_RATES[code] || 0);
  }

  function defaultCurrencyForCity(city, project) {
    return normalizeCurrency(COUNTRY_CURRENCIES[city?.country || city?.countryCode || ""] || project?.currency || "CNY");
  }

  const CITY_TRANSIT_FARES = {
    "北京":{ metro:3, bus:2 }, "上海":{ metro:3, bus:2 }, "广州":{ metro:2, bus:2 }, "深圳":{ metro:2, bus:2 }, "成都":{ metro:2, bus:2 }, "杭州":{ metro:2, bus:2 }, "香港":{ metro:10, bus:5 },
    "东京":{ metro:180, bus:210 }, "大阪":{ metro:190, bus:210 }, "首尔":{ metro:1400, bus:1400 }, "新加坡":{ metro:1.2, bus:1.2 }, "曼谷":{ metro:35, bus:15 },
    "莫斯科":{ metro:75, bus:65 }, "圣彼得堡":{ metro:75, bus:65 }, "新西伯利亚":{ metro:40, bus:35 }, "伦敦":{ metro:3.2, bus:1.75 }, "巴黎":{ metro:2.5, bus:2.5 }, "纽约":{ metro:2.9, bus:2.9 }, "洛杉矶":{ metro:1.75, bus:1.75 }, "悉尼":{ metro:4.5, bus:3 }
  };

  const DEFAULT_TAXI_RATES = {
    CNY:{ base:13, perKm:2.6, perMin:0.5 }, JPY:{ base:500, perKm:300, perMin:40 }, KRW:{ base:4800, perKm:1000, perMin:150 }, RUB:{ base:300, perKm:30, perMin:8 }, USD:{ base:4, perKm:1.8, perMin:0.35 }, EUR:{ base:4.5, perKm:2, perMin:0.4 }, GBP:{ base:3.8, perKm:2.2, perMin:0.35 }, AUD:{ base:4.5, perKm:2.2, perMin:0.45 }, NZD:{ base:4, perKm:2.3, perMin:0.45 }, CAD:{ base:4.2, perKm:1.8, perMin:0.4 }, SGD:{ base:4.6, perKm:1.2, perMin:0.2 }, THB:{ base:45, perKm:12, perMin:2 }, AED:{ base:12, perKm:2.5, perMin:0.5 }
  };

  const FALLBACK_CNY_RATES = {
    CNY: 1, USD: 7.1, EUR: 7.8, GBP: 9.1, JPY: 0.048, KRW: 0.005, RUB: 0.078,
    HKD: 0.91, TWD: 0.22, SGD: 5.3, THB: 0.2, VND: 0.00028, MYR: 1.55,
    IDR: 0.00044, PHP: 0.12, INR: 0.085, AED: 1.93, SAR: 1.89, QAR: 1.95,
    TRY: 0.2, ILS: 1.95, CHF: 8.9, NOK: 0.67, SEK: 0.68, DKK: 1.05,
    ISK: 0.052, CZK: 0.31, HUF: 0.019, PLN: 1.8, AUD: 4.7, NZD: 4.2,
    CAD: 5.1, MXN: 0.39, BRL: 1.3, ARS: 0.006, CLP: 0.0075, PEN: 1.9,
    COP: 0.0017, ZAR: 0.39, EGP: 0.15, MAD: 0.72, KES: 0.055, KHR: 0.00175,
    MMR: 0.0034
  };

  const exchangeRateCache = {};
  const navigationPlanCache = {};
  const routeMetricsCache = {};

  function isLocalTransportMode(mode) {
    return LOCAL_TRANSPORT_MODES.has(mode);
  }

  function transportModeOptions(selected = "plane") {
    const options = SELECTABLE_TRANSPORT_MODES.includes(selected) ? SELECTABLE_TRANSPORT_MODES : [selected, ...SELECTABLE_TRANSPORT_MODES];
    return options.map((key) => `<option value="${key}" ${selected === key ? "selected" : ""}>${TRANSPORT_MODES[key]}</option>`).join("");
  }

  function renderTransportLegRow(segment = {}, index = 0) {
    const defaultCurrency = normalizeCurrency(segment.costCurrency || segment.localCurrency || activeProject()?.currency || "CNY");
    return `
      <div class="transport-leg-row" data-transport-row>
        <span class="transport-leg-index">${index + 1}</span>
        <label><span>交通方式 <b>*</b></span><select class="form-control" data-segment="mode">${transportModeOptions(segment.mode || (index === 0 ? "plane" : "train"))}</select></label>
        <label data-time-field="start"><span>开始（当地）<b>*</b></span><input class="form-control" data-segment="startTime" type="time" required value="${attr(segment.startTime || "")}"></label>
        <label data-time-field="end"><span>结束（当地）</span><input class="form-control" data-segment="endTime" type="time" value="${attr(segment.endTime || "")}"></label>
        <label><span>从哪里出发</span><input class="form-control" data-segment="from" data-place-autocomplete="segment-from" value="${attr(segment.from || "")}" placeholder="输入城市、机场或站点" autocomplete="off" required><input type="hidden" data-segment="fromTimezone" value="${attr(segment.fromTimezone || "")}"><input type="hidden" data-segment="fromLat" value="${attr(segment.fromLat || "")}"><input type="hidden" data-segment="fromLng" value="${attr(segment.fromLng || "")}"><input type="hidden" data-segment="fromCity" value="${attr(segment.fromCity || "")}"><input type="hidden" data-segment="fromCountry" value="${attr(segment.fromCountry || "")}"><input type="hidden" data-segment="fromCurrency" value="${attr(segment.fromCurrency || "")}"></label>
        <label><span>到哪里</span><input class="form-control" data-segment="to" data-place-autocomplete="segment-to" value="${attr(segment.to || "")}" placeholder="输入城市、机场或站点" autocomplete="off" required><input type="hidden" data-segment="toTimezone" value="${attr(segment.toTimezone || "")}"><input type="hidden" data-segment="toLat" value="${attr(segment.toLat || "")}"><input type="hidden" data-segment="toLng" value="${attr(segment.toLng || "")}"><input type="hidden" data-segment="toCity" value="${attr(segment.toCity || "")}"><input type="hidden" data-segment="toCountry" value="${attr(segment.toCountry || "")}"><input type="hidden" data-segment="toCurrency" value="${attr(segment.toCurrency || "")}"></label>
        <label data-cost-field><span>票价 / 费用</span><div class="currency-input-pair"><input class="form-control" data-segment="cost" type="number" min="0" step="0.01" value="${attr(segment.costOriginal ?? segment.cost ?? segment.costCny ?? 0)}"><select class="form-control" data-segment="costCurrency" data-currency-touched="${segment.costCurrency ? "1" : "0"}">${currencyOptions(defaultCurrency)}</select></div></label>
        <button class="transport-leg-remove" type="button" data-action="remove-transport-leg" title="删除这一段交通">${icon("trash")}</button>
        <div class="transport-time-result" data-transport-time>${segment.durationMinutes ? `${escapeHtml(formatDuration(segment.durationMinutes))}${segment.timezoneDiffMinutes ? ` · 时差 ${segment.timezoneDiffMinutes > 0 ? "+" : ""}${(segment.timezoneDiffMinutes / 60).toFixed(segment.timezoneDiffMinutes % 60 ? 1 : 0)} 小时` : ""}` : "选择机场后可自动计算当地时差与预计耗时"}</div>
      </div>
    `;
  }

  function updateItemFormForType(type) {
    const form = $('form[data-form="item"]');
    if (!form) return;
    form.querySelectorAll("[data-type-fields]").forEach((field) => {
      const allowed = field.dataset.typeFields.split(",");
      const collapsed = !allowed.includes(type);
      field.classList.toggle("hidden", collapsed);
      field.querySelectorAll("input, select, textarea").forEach((control) => {
        control.disabled = collapsed;
      });
    });
    const title = form.querySelector('input[name="title"]');
    const titleField = form.querySelector("[data-title-field]");
    const titleLabel = form.querySelector("[data-title-label]");
    const isTransport = type === "transport";
    if (titleField) titleField.classList.toggle("hidden", isTransport);
    if (title) {
      if(type==="sight"){title.dataset.placeAutocomplete="sight-title";title.dataset.placeFilter="attraction";title.autocomplete="off"}
      else{delete title.dataset.placeAutocomplete;delete title.dataset.placeFilter}
      title.required = ["food", "other", "shopping"].includes(type);
      title.placeholder = type === "food" ? "餐厅或咖啡馆名称" : type === "shopping" ? "购物地点名称" : "安排名称，可不填";
    }
    if (titleLabel) titleLabel.textContent = type === "food" ? "名称" : type === "shopping" ? "地点" : "安排名称";
    const location = form.querySelector('input[name="location"]');
    if(form.drawSight&&type==="sight")requestAnimationFrame(form.drawSight);
    if (location) {
      location.placeholder = type === "sight" ? "景点名称或完整地址" : type === "food" ? "餐厅地址" : type === "shopping" ? "购买地址" : "地点或地址";
      location.dataset.placeFilter = type === "sight" ? "attraction" : type === "food" ? "food" : type === "shopping" ? "shopping" : "";
    }
    const locationLabel = form.querySelector("[data-location-label]");
    if (locationLabel) locationLabel.textContent = type === "sight" ? "景点名称 / 地址" : type === "food" ? "地址" : type === "shopping" ? "地址" : "地点 / 地址";
    const costLabel = form.querySelector("[data-cost-label]");
    if (costLabel) costLabel.textContent = type === "shopping" ? "价格" : "花费";
    form.querySelectorAll("[data-transport-row]").forEach(updateTransportModeFields);
  }

  function positionTools(){
    return `<div data-position-tools style="margin-top:10px;display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px">
      <button type="button" class="button button-soft button-small" data-locate style="min-height:40px">${icon("pin")} 使用当前位置</button>
      <button type="button" class="button button-ghost button-small" data-restore>恢复原地址定位</button>
      <small role="status" style="width:100%;font-size:13px;line-height:1.5;color:var(--ink-soft)"></small>
    </div>`;
  }

  function bindPosition(form,record){
    if(!form)return;
    const tools=form.querySelector("[data-position-tools]");
    const locate=tools.querySelector("[data-locate]"),restore=tools.querySelector("[data-restore]");
    const message=tools.querySelector("small"), fields=form.elements;
    const address=fields.namedItem("address"),link=fields.namedItem("sightLocationLink");
    const lat=fields.namedItem("lat"),lng=fields.namedItem("lng");
    const original=record.devicePin;
    let request=0;
    function display(pin,info=""){
      form.devicePin=pin;
      form.locating=false;
      locate.disabled=false;
      restore.style.display=pin?"":"none";
      if(address){
        address.required=!pin;
        address.previousElementSibling.textContent=pin?"酒店地址（选填）":"酒店地址 *";
      }
      if(link)link.parentElement.querySelector("label").textContent=pin?"地点链接（备用）":"地点链接";
      if(pin){
        lat.value=pin.lat;lng.value=pin.lng;
        const error=Math.ceil(pin.accuracy);
        message.textContent=info+"优先使用现场定位"+(error?"，精度约 "+error+" 米":"")+"。"+(error>100?"范围较大，建议到开阔处重新定位。":"")+"保存后生效，原链接保留。";
      }else message.textContent=info+"仅获取一次位置，保存后用于此地点。";
      if(address)updateAccommodationMapPreview(form);
      form.drawSight?.();
    }
    display(original||null);
    restore.onclick=()=>{
      request++;
      const previous=form.devicePin.previous;
      lat.value=previous?.lat??"";lng.value=previous?.lng??"";
      display(null,"已恢复地址定位。");
      if(link)updateSightLink(form);
    };
    locate.onclick=()=>{
      if(!window.isSecureContext||!navigator.geolocation){
        display(form.devicePin,"请在支持定位的浏览器中通过 HTTPS 打开。");
        return;
      }
      const ticket=++request;
      const active=()=>form.isConnected&&ticket===request;
      form.locating=true;
      locate.disabled=true;
      message.textContent="正在获取位置，请允许浏览器访问定位…";
      function fail(e){
        if(!active())return;
        display(form.devicePin,({1:"未获授权，请检查系统和浏览器的位置权限。",2:"暂时无法获取位置，请稍后重试。",3:"定位超时，请重试。"})[e.code]||"定位失败，请重试。");
      }
      try{
        navigator.geolocation.getCurrentPosition(({coords})=>{
          if(!active())return;
          const pin=parseMapLinkCoordinates([coords.latitude,coords.longitude].join(","));
          if(!pin)return fail({code:2});
          display({...pin,accuracy:coords.accuracy,previous:form.devicePin?.previous||{lat:lat.value,lng:lng.value}});
        },fail,{enableHighAccuracy:true,timeout:15000,maximumAge:0});
      }catch(e){fail(e)}
    };
    form.addEventListener("input",e=>{
      if(![link,address].includes(e.target))return;
      if(form.devicePin)form.devicePin={...form.devicePin,previous:null};
      else if(address){lat.value="";lng.value=""}
    });
  }

  function poiLinks(place){
    const pair=place.lat+","+place.lng;
    return {
      google:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(pair),
      amap:"https://uri.amap.com/marker?position="+place.lng+","+place.lat+"&coordinate=wgs84&name="+encodeURIComponent(place.name||"目的地")
    };
  }

  function setupSightSearch(form){
    const fields=form.elements;
    const title=fields.namedItem("title"),location=fields.namedItem("location"),link=fields.namedItem("sightLocationLink");
    const box=form.querySelector("[data-poi]"),status=box.querySelector("small"),preview=box.querySelector("div"),provider=box.querySelector("select");
    const lat=fields.namedItem("lat"),lng=fields.namedItem("lng");
    let map,marker,chosen;
    const point=()=>parseMapLinkCoordinates([lat.value,lng.value].join(","));
    function draw(){
      const pin=form.devicePin||parseMapLinkCoordinates(link.value)||point();
      preview.hidden=!pin;
      provider.hidden=!pin||!!form.devicePin;
      if(!pin||!window.L)return;
      if(!map){
        map=L.map(preview,{scrollWheelZoom:false,dragging:false,touchZoom:false,doubleClickZoom:false});
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap contributors",maxZoom:19}).addTo(map);
        marker=L.circleMarker(pin,{radius:9,color:"white",weight:3,fillColor:"#dd5926",fillOpacity:1}).addTo(map);
      }
      map.invalidateSize().setView(pin,16,{animate:false});
      marker.setLatLng(pin);
    }
    form.drawSight=draw;
    function fill(place,source){
      if(!parseMapLinkCoordinates([place.lat,place.lng].join(",")))return;
      chosen=place;
      link.dataset.manual="";
      if(source===title||!title.value.trim()||title.dataset.poi===title.value){
        title.value=place.name;title.dataset.poi=title.value;
      }
      location.value=[...new Set([place.name,place.address||place.city].filter(Boolean))].join(" · ");
      location.dataset.selectedLabel=location.value;
      title.dataset.selectedLabel=title.value;
      provider.value=/^(中国|中国大陆|China|CN)$/i.test(place.countryCode||place.country)?"amap":"google";
      link.value=poiLinks(place)[provider.value];
      if(form.devicePin)form.devicePin={...form.devicePin,previous:{lat:place.lat,lng:place.lng}};
      else {lat.value=place.lat;lng.value=place.lng}
      status.textContent=form.devicePin?"已填入备用链接，现场定位优先。":"已匹配 "+place.name+"，可在下方核对位置。";
      draw();
    }
    form.fillSight=fill;
    form.poiStatus=status;
    provider.value=link.value.includes("amap.com")?"amap":"google";
    provider.onchange=()=>{
      const pin=parseMapLinkCoordinates(link.value)||point();
      if(pin)link.value=poiLinks({...pin,name:chosen?.name||location.value})[provider.value];
    };
    link.addEventListener("input",()=>{
      ++placeSearchSerial;
      link.dataset.manual=link.value?"1":"";
      chosen=null;
      if(!form.devicePin){lat.value="";lng.value=""}
      provider.value=link.value.includes("amap.com")?"amap":"google";
      status.textContent=parseMapLinkCoordinates(link.value)?"已从链接读取位置。":"可手动填写带坐标的地图链接。";
      draw();
    });
    for(const input of [title,location])input.addEventListener("input",()=>{
      if(location.dataset.placeFilter!=="attraction")return;
      if((input===location&&!link.dataset.manual)||chosen&&title.dataset.poi){
        link.value="";chosen=null;
        if(!form.devicePin){lat.value="";lng.value=""}
        if(input===title)location.value="";
        draw();
      }
      input.dataset.selectedLabel="";
      status.textContent="输入景点名称，选择匹配地点或手动填写。";
    });
    draw();
  }

  function updateSightLink(form) {
    if(form?.devicePin)return;
    if (!form) return;
    const link = form.querySelector('input[name="sightLocationLink"]');
    const lat = form.querySelector('input[name="lat"]');
    const lng = form.querySelector('input[name="lng"]');
    const coords = parseMapLinkCoordinates(link?.value || "");
    if (coords) {
      lat.value = coords.lat.toFixed(6);
      lng.value = coords.lng.toFixed(6);
      const location = form.querySelector('input[name="location"]');
      if (location && !location.value.trim()) location.value = readableAddress(link.value) === "地图链接" ? "" : readableAddress(link.value);
    }
  }

  function openItemModal(itemId = null, dayId = null, prefill = {}) {
    const project = activeProject();
    if (!project) return;
    const found = itemId ? findItem(project, itemId) : null;
    const day = found?.day || findDay(project, dayId || state.activeDayId);
    const item = found?.item || {
      time: prefill.time || "",
      type: prefill.type || "sight",
      title: prefill.title || "",
      location: prefill.location || "",
      notes: prefill.notes || "",
      plannedDuration: 0,
      actualDuration: 0,
      plannedCost: prefill.plannedCost || 0,
      actualCost: 0,
      status: "planned",
      lat: prefill.lat || "",
      lng: prefill.lng || "",
      transportSegments: prefill.transportSegments || []
    };
    const isEditing = Boolean(found);
    const city = project.cities.find((entry) => entry.id === day.cityId);
    const priceCurrency = normalizeCurrency(item.plannedCurrency || (isEditing && Number(item.plannedCost) ? project.currency : defaultCurrencyForCity(city, project)));
    const allowedTypes = state.travelMode
      ? ["transport", "sight", "food", "shopping", "other"]
      : ["transport", "sight", "food", "other"];
    const transportSegments = item.type === "transport" && item.transportSegments?.length
      ? item.transportSegments
      : item.type === "transport"
        ? [{ mode: item.subtype || "plane", startTime: item.time || "", endTime: item.endTime || "", from: item.location || "", to: "", costOriginal: item.plannedCost || 0, costCurrency: priceCurrency }]
        : [];
    openModal(`
      ${modalHeader(isEditing ? "编辑行程安排" : state.travelMode ? "记录此刻行程" : "添加行程安排", `${formatDate(day.date)} · ${day.city}`, state.travelMode ? "LIVE TRAVEL" : "TRIP PLAN")}
      <form data-form="item">
        <input type="hidden" name="dayId" value="${attr(day.id)}">
        <input type="hidden" name="itemId" value="${attr(item.id || "")}">
        <input type="hidden" name="country" value="${attr(item.country || "")}">
        <input type="hidden" name="lat" value="${attr(item.lat || "")}">
        <input type="hidden" name="lng" value="${attr(item.lng || "")}">
        <div class="modal-body">
          <div class="type-picker compact-type-picker">
            ${allowedTypes.map((key) => {
              const meta = TYPE_META[key];
              return `<label class="type-choice"><input type="radio" name="type" value="${key}" ${item.type === key ? "checked" : ""}><span class="type-choice-card"><i class="plan-icon ${key}">${icon(meta.icon)}</i><strong>${meta.label}</strong></span></label>`;
            }).join("")}
          </div>

          <div class="form-grid item-form-grid">
            <div class="form-field full" data-type-fields="transport">
              <div class="transport-builder">
                <div class="transport-builder-head">
                  <div><strong>多段交通</strong><small>飞机、火车等填写当地发到时间；导航只需选择起终点。</small></div>
                  <button class="button button-soft button-small" type="button" data-action="add-transport-leg">${icon("plus")} 添加一段</button>
                </div>
                <div id="transportLegList">
                  ${transportSegments.map((segment, index) => renderTransportLegRow(segment, index)).join("") || renderTransportLegRow({}, 0)}
                </div>
              </div>
            </div>

            <div class="form-field" data-type-fields="transport,sight,food,shopping,other">
              <label>时间（可选）</label>
              <input class="form-control" name="time" type="time" value="${attr(item.time || "")}">
            </div>

            <div class="form-field full" data-title-field data-type-fields="sight,food,shopping,other">
              <label data-title-label>安排名称</label>
              <input class="form-control" name="title" value="${attr(item.title || "")}" placeholder="安排名称，可不填">
            </div>

            <div class="form-field full" data-type-fields="sight,food,shopping,other">
              <label data-location-label>地点 / 地址</label>
              <input class="form-control" name="location" data-place-autocomplete="location" autocomplete="off" value="${attr(item.location || "")}" placeholder="地点或地址">
            </div>

            <div class="form-field full" data-type-fields="sight,shopping,food,other">
              <label>地点链接</label>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px">
                <a class="button button-soft button-small" style="min-height:40px;text-decoration:none;flex:1 1 145px" href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">${icon("map")} Google 地图搜索 ↗</a>
                <a class="button button-soft button-small" style="min-height:40px;text-decoration:none;flex:1 1 130px" href="https://ditu.amap.com/ssr/search" target="_blank" rel="noopener noreferrer">${icon("pin")} 高德地图搜索 ↗</a>
              </div>
              <input class="form-control" name="sightLocationLink" type="url" value="${attr(item.mapLink || "")}" placeholder="粘贴高德、Google、Yandex 或 2GIS 地点链接">
              <section data-poi data-type-fields="sight" style="margin:8px 0">
                <small role="status" style="font-size:13px;line-height:1.6">输入景点名可自动匹配，也可手动粘贴链接。</small>
                <select aria-label="地图链接类型" hidden style="margin:6px;padding:6px;border:1px solid #aac1b7;border-radius:8px"><option value="google">Google Maps</option><option value="amap">高德地图</option></select>
                <div hidden style="height:170px;border-radius:12px;isolation:isolate;z-index:0;background:#ddebe6"></div>
              </section>
              ${positionTools()}
            </div>

            <div class="form-field" data-type-fields="sight,shopping">
              <label><span data-cost-label>${item.type === "shopping" ? "价格" : "花费"}</span><div class="currency-input-pair"><input class="form-control" name="plannedCost" type="number" min="0" step="0.01" value="${attr(item.plannedCost || 0)}"><select class="form-control" name="priceCurrency">${currencyOptions(priceCurrency)}</select></div></label>
            </div>

            <div class="form-field full" data-type-fields="shopping">
              <label>购买物品</label>
              <input class="form-control" name="purchaseItem" value="${attr(item.purchaseItem || "")}" placeholder="填写购买的物品">
            </div>

            <div class="form-field full">
              <label>备注</label>
              <textarea class="form-control form-control-compact" name="notes" placeholder="可以留空">${escapeHtml(item.notes || "")}</textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          ${isEditing ? `<button class="button button-danger" type="button" data-action="delete-item" data-item-id="${attr(item.id)}">${icon("trash")} 删除</button>` : ""}
          <span class="footer-hint">时间与备注均可不填</span>
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button button-primary" type="submit">${isEditing ? "保存" : "添加"}</button>
        </div>
      </form>
    `);
    bindPosition($('form[data-form="item"]'),item);
    setupSightSearch($('form[data-form="item"]'));
    window.setTimeout(() => {
      updateItemFormForType(item.type);
      const sightLink = $('form[data-form="item"] input[name="sightLocationLink"]');
      sightLink?.addEventListener("input", () => updateSightLink(sightLink.closest("form")));
      updateSightLink(sightLink?.closest("form"));
    }, 20);
  }

  function addTransportLegRow(segment = {}) {
    const list = $("#transportLegList");
    if (!list) return;
    const index = list.querySelectorAll("[data-transport-row]").length;
    list.insertAdjacentHTML("beforeend", renderTransportLegRow(segment, index));
  }

  function reindexTransportLegs() {
    $$("#transportLegList [data-transport-row]").forEach((row, index) => {
      const badge = row.querySelector(".transport-leg-index");
      if (badge) badge.textContent = index + 1;
    });
  }

  function buildRouteIframeUrl(project, start, end) {
    const providerKey = start.country === "中国" ? "amap" : start.country === "俄罗斯" ? "yandex" : (state.mapProvider || "yandex");
    const startName = start.name || "出发地";
    const endName = end.name || "目的地";
    if (providerKey === "amap") {
      return `https://ditu.amap.com/dir?from%5Bname%5D=${encodeURIComponent(startName)}&from%5Blonlat%5D=${start.lng},${start.lat}&to%5Bname%5D=${encodeURIComponent(endName)}&to%5Blonlat%5D=${end.lng},${end.lat}&type=bus`;
    }
    if (providerKey === "google") {
      return `https://www.google.com/maps?saddr=${start.lat},${start.lng}&daddr=${end.lat},${end.lng}&output=embed&hl=${mapLanguage(start.country || "")}`;
    }
    if (providerKey === "osm") {
      const pad = 0.02;
      const bbox = [Math.min(start.lng, end.lng) - pad, Math.min(start.lat, end.lat) - pad, Math.max(start.lng, end.lng) + pad, Math.max(start.lat, end.lat) + pad].join("%2C");
      return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${start.lat}%2C${start.lng}`;
    }
    if (providerKey === "twogis") {
      return `https://widgets.2gis.com/widget?type=firmsonmap&options=${encodeURIComponent(JSON.stringify({ pos: { lat: start.lat, lon: start.lng, zoom: 13 } }))}`;
    }
    return `https://yandex.com/map-widget/v1/?rtext=${start.lat}%2C${start.lng}~${end.lat}%2C${end.lng}&rtt=auto&ll=${(start.lng + end.lng) / 2}%2C${(start.lat + end.lat) / 2}&z=12`;
  }

  async function calculateSightRoute(form) {
    if (!form) return;
    const project = activeProject();
    const originLat = Number(form.querySelector('input[name="sightOriginLat"]')?.value);
    const originLng = Number(form.querySelector('input[name="sightOriginLng"]')?.value);
    const destLat = Number(form.querySelector('input[name="lat"]')?.value);
    const destLng = Number(form.querySelector('input[name="lng"]')?.value);
    if (![originLat, originLng, destLat, destLng].every(Number.isFinite)) {
      toast("请选择带坐标的出发地和景点地址", "!");
      return;
    }
    const button = form.querySelector('[data-action="calculate-sight-route"]');
    if (button) {
      button.disabled = true;
      button.innerHTML = `${icon("refresh")} 计算中…`;
    }
    const originName = form.querySelector('input[name="sightOrigin"]')?.value || "出发地";
    const destinationName = form.querySelector('input[name="location"]')?.value || "目的地";
    const originTimezone = form.querySelector('input[name="sightOriginTimezone"]')?.value || "Asia/Shanghai";
    const originCity = form.querySelector('input[name="sightOriginCity"]')?.value || "";
    const originCountry = form.querySelector('input[name="sightOriginCountry"]')?.value || "";
    const currency = form.querySelector('input[name="sightOriginCurrency"]')?.value || "CNY";
    const segment = {
      fromLat: originLat, fromLng: originLng, toLat: destLat, toLng: destLng,
      fromTimezone: originTimezone, toTimezone: originTimezone, fromCity: originCity
    };
    try {
      let legs = [];
      let durationMinutes = 0;
      let distanceKm = 0;
      let source = "";
      let rawMinutes = 0;
      try {
        const navigation = await fetchNavigationPlan(segment);
        legs = navigation.legs;
        rawMinutes = navigation.durationMinutes;
        distanceKm = legs.reduce((sum, leg) => sum + Number(leg.distanceMeters || 0), 0) / 1000;
        source = navigation.source;
      } catch (error) {
        const metrics = await fetchRouteMetrics(segment, "bus");
        distanceKm = metrics.distanceKm;
        rawMinutes = metrics.distanceKm / 18 * 60 + 8;
        source = metrics.source;
      }
      durationMinutes = roundUpToFive(rawMinutes);
      const transitLegs = legs.filter((leg) => !["WALK", "BIKE"].includes(leg.mode));
      const fare = CITY_TRANSIT_FARES[originCity]?.metro ?? localFareFallback(currency);
      const localCost = transitLegs.length ? fare * Math.max(1, transitLegs.length) : (distanceKm > 2.5 ? fare : 0);
      const exchange = await getCnyExchangeRate(currency);
      const cnyCost = Math.round(localCost * exchange.rate * 100) / 100;
      const modeSummary = legs.length
        ? [...new Set(legs.map((leg) => `${leg.label}${leg.routeShortName ? ` ${leg.routeShortName}` : ""}`))].join(" + ")
        : "步行 / 公共交通（路线估算）";
      form.querySelector('input[name="sightTransportMode"]').value = modeSummary;
      form.querySelector('input[name="sightEstimatedDuration"]').value = String(durationMinutes);
      form.querySelector('input[name="sightEstimatedCost"]').value = String(cnyCost);
      const preview = form.querySelector("[data-sight-route-preview]");
      const iframe = preview?.querySelector("iframe");
      if (iframe) iframe.src = buildRouteIframeUrl(project, { lat: originLat, lng: originLng, name: originName, country: originCountry }, { lat: destLat, lng: destLng, name: destinationName });
      const steps = preview?.querySelector("[data-sight-route-steps]");
      if (steps) steps.innerHTML = legs.length ? `<small>${escapeHtml(source)}</small><ol>${legs.map((leg) => `<li>${escapeHtml(leg.label)} ${escapeHtml(leg.routeShortName || "")} ${escapeHtml(leg.fromName || "")} → ${escapeHtml(leg.toName || "")}</li>`).join("")}</ol>` : `<small>${escapeHtml(source)} · ${distanceKm.toFixed(1)} km</small>`;
      preview?.classList.remove("hidden");
      form._sightNavigation = {
        origin: originName,
        originLat, originLng, originTimezone, originCity, originCountry, originCurrency: currency,
        destination: destinationName, destinationLat: destLat, destinationLng: destLng,
        transportMode: modeSummary, estimatedDuration: durationMinutes, estimatedCost: cnyCost,
        localCurrency: currency, localPrice: localCost, exchangeRate: exchange.rate,
        routeLegs: legs, calculationSource: source
      };
      toast("到达路线和交通信息已计算");
    } catch (error) {
      toast("路线暂时无法计算，请稍后重试", "!");
    } finally {
      if (button) {
        button.disabled = false;
        button.innerHTML = `${icon("navigation")} 计算路线`;
      }
    }
  }

  function openAddCityModal() {
    const project = activeProject();
    if (!project) return;
    openModal(`
      ${modalHeader("添加一个旅行城市", "每个城市独立规划日期和行程，住宿也记录在所属城市下。", "ADD CITY")}
      <form data-form="add-city">
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field full">
              <label>城市名称 <span>*</span></label>
              <input class="form-control" name="name" required data-place-autocomplete="city-record" data-place-filter="city" autocomplete="off" placeholder="例如：杭州">
              <input type="hidden" name="lat" value="">
              <input type="hidden" name="lng" value="">
              <input type="hidden" name="tz" value="">
            </div>
            <div class="form-field full">
              <label>国家 / 地区</label>
              <input class="form-control" name="country" placeholder="例如：中国">
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button button-primary" type="submit">${icon("plus")} 添加城市</button>
        </div>
      </form>
    `, "modal-small");
  }

  function openAddDayModal(cityId = null) {
    const project = activeProject();
    if (!project) return;
    if (!project.cities?.length) {
      openAddCityModal();
      return;
    }
    const city = project.cities.find((entry) => entry.id === cityId) || project.cities[0];
    const cityDays = project.days.filter((day) => day.cityId === city.id).sort((a, b) => (a.date||"").localeCompare(b.date||""));
    const defaultDate = cityDays.length ? addDays(cityDays[cityDays.length - 1].date, 1) : project.startDate;
    openModal(`
      ${modalHeader(`给${city.name}添加一天`, "日期必须位于整个旅行周期内；不同城市可以拥有相同日期，用来记录中转日。", "ADD CITY DAY")}
      <form data-form="day">
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field">
              <label>所属城市 <span>*</span></label>
              <select class="form-control" name="cityId">
                ${project.cities.map((entry) => `<option value="${attr(entry.id)}" ${entry.id === city.id ? "selected" : ""}>${escapeHtml(entry.country ? `${entry.country} · ` : "")}${escapeHtml(entry.name)}</option>`).join("")}
              </select>
            </div>
            <div class="form-field">
              <label>日期 <span>*</span></label>
              <input class="form-control" name="date" type="date" required min="${attr(project.startDate)}" max="${attr(project.endDate)}" value="${attr(defaultDate)}">
            </div>
            <div class="form-field full">
              <label>这一天的主题 <span>*</span></label>
              <input class="form-control" name="title" required placeholder="例如：西湖漫步">
            </div>
            <div class="form-field full">
              <label>当天小记</label>
              <textarea class="form-control" name="summary" placeholder="可以先留白，旅途中再回来补充。"></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <span class="footer-hint">每个城市独立维护自己的日期列表</span>
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button button-primary" type="submit">${icon("plus")} 添加一天</button>
        </div>
      </form>
    `);
  }

  function openAccommodationModal(cityId) {
    const project = activeProject();
    const city = project?.cities?.find((entry) => entry.id === cityId);
    if (!project || !city) return;
    const stay = city.accommodation || {
      hotelName: "",
      address: "",
      lat: "",
      lng: "",
      checkInDate: project.startDate,
      checkOutDate: addDays(project.startDate, 1),
      plannedCost: 0,
      bookingInfo: "",
      notes: ""
    };
    const stayCurrency = normalizeCurrency(stay.currency || (city.accommodation?.plannedCost ? project.currency : defaultCurrencyForCity(city, project)));
    openModal(`
      ${modalHeader(`${city.name}住宿`, "每个城市只保留一条住宿记录，不占用每日行程。", "CITY ACCOMMODATION")}
      <form data-form="accommodation">
        <input type="hidden" name="cityId" value="${attr(city.id)}">
        <input type="hidden" name="lat" value="${attr(stay.lat || "")}">
        <input type="hidden" name="lng" value="${attr(stay.lng || "")}">
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-field full">
              <label>酒店名称 <span>*</span></label>
              <input class="form-control" name="hotelName" required value="${attr(stay.hotelName || "")}" placeholder="例如：Metropol 酒店">
            </div>
            <div class="form-field full">
              <label>酒店地址 <span>*</span></label>
              <input class="form-control" name="address" required data-place-autocomplete="accommodation-address" data-place-filter="lodging" autocomplete="off" value="${attr(stay.address || "")}" placeholder="输入酒店名称或完整地址">
              ${positionTools()}
            </div>
            <div class="form-field full">
              <div class="item-map-preview" data-accommodation-preview></div>
            </div>
            <div class="form-field">
              <label>入住日期 <span>*</span></label>
              <input class="form-control" name="checkInDate" type="date" required min="${attr(project.startDate)}" max="${attr(project.endDate)}" value="${attr(stay.checkInDate || project.startDate)}">
            </div>
            <div class="form-field">
              <label>退房日期 <span>*</span></label>
              <input class="form-control" name="checkOutDate" type="date" required min="${attr(project.startDate)}" max="${attr(project.endDate)}" value="${attr(stay.checkOutDate || addDays(project.startDate, 1))}">
            </div>
            <div class="form-field">
              <label><span>提前预订花费</span><div class="currency-input-pair"><input class="form-control" name="plannedCost" type="number" min="0" step="0.01" value="${attr(stay.plannedCost || 0)}"><select class="form-control" name="currency">${currencyOptions(stayCurrency)}</select></div></label>
            </div>
            <div class="form-field">
              <label>预约 / 房型信息</label>
              <input class="form-control" name="bookingInfo" value="${attr(stay.bookingInfo || "")}" placeholder="例如：双床房，免费取消">
            </div>
            <div class="form-field full">
              <label>备注</label>
              <textarea class="form-control form-control-compact" name="notes" placeholder="早餐、入住须知、前台联系方式……">${escapeHtml(stay.notes || "")}</textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <span class="footer-hint">住宿会显示在${escapeHtml(city.name)}概览和最终旅程图中</span>
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button button-primary" type="submit">保存住宿</button>
        </div>
      </form>
    `);
    bindPosition($('form[data-form="accommodation"]'),stay);
    window.setTimeout(() => updateAccommodationMapPreview($('form[data-form="accommodation"]')), 30);
  }

  function updateAccommodationMapPreview(form) {
    if (!form) return;
    const preview = form.querySelector("[data-accommodation-preview]");
    if (!preview) return;
    if(form.devicePin){preview.textContent="住宿将使用现场位置";return}
    const location = form.querySelector('input[name="address"]')?.value?.trim() || "";
    const lat = form.querySelector('input[name="lat"]')?.value?.trim() || "";
    const lng = form.querySelector('input[name="lng"]')?.value?.trim() || "";
    if (!location) {
      preview.innerHTML = `<span>${icon("stay")} 填写酒店地址后，住宿会出现在最终旅程长图中</span>`;
      return;
    }
    preview.innerHTML = lat && lng
      ? `<span>${icon("check")} 地址已定位，会同步到${escapeHtml(activeProject()?.title || "本次旅行")}的住宿清单</span>`
      : `<span>${icon("stay")} 地址已记录，保存时会自动尝试定位并写入旅程长图</span>`;
  }

  function openPhotoCaptionModal(photoId) {
    const project = activeProject();
    const photo = project?.photos.find((entry) => entry.id === photoId);
    if (!photo) return;
    openModal(`
      ${modalHeader("给照片写一句说明", "一句短短的话，会让回忆更容易被想起。", "PHOTO NOTE")}
      <form data-form="photo-caption">
        <input type="hidden" name="photoId" value="${attr(photo.id)}">
        <div class="modal-body">
          <div class="form-field">
            <label>照片说明</label>
            <input class="form-control" name="caption" value="${attr(photo.caption || "")}" placeholder="例如：红场的第一场雪">
          </div>
        </div>
        <div class="modal-footer">
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button button-primary" type="submit">保存说明</button>
        </div>
      </form>
    `, "modal-small");
  }

  function openConfirmModal({ title, message, confirmLabel = "确认删除", formType, hidden = {}, danger = true }) {
    openModal(`
      ${modalHeader(title, "", "PLEASE CONFIRM")}
      <form data-form="${attr(formType)}">
        ${Object.entries(hidden).map(([key, value]) => `<input type="hidden" name="${attr(key)}" value="${attr(value)}">`).join("")}
        <div class="modal-body">
          <div class="confirm-icon">${icon("alert")}</div>
          <div style="font-size:11px;line-height:1.8">${escapeHtml(message)}</div>
        </div>
        <div class="modal-footer">
          <button class="button button-ghost" type="button" data-action="close-modal">取消</button>
          <button class="button ${danger ? "button-danger" : "button-primary"}" type="submit">${escapeHtml(confirmLabel)}</button>
        </div>
      </form>
    `, "modal-small");
  }

  function openThemeModal() {
    const project = activeProject();
    if (!project) return;
    const activeTheme = currentThemeId(project);
    openModal(`
      ${modalHeader("选择这次旅行的配色", "配色会跟随当前旅行项目保存，让网页氛围与目的地更贴近。", "TRAVEL PALETTE")}
      <div class="modal-body">
        <div class="theme-grid">
          ${Object.entries(THEMES).map(([key, theme]) => `
            <button class="theme-card ${key === activeTheme ? "active" : ""}" data-action="select-theme" data-theme="${key}" style="--t1:${theme.swatches[0]};--t2:${theme.swatches[1]};--t3:${theme.swatches[2]};--t4:${theme.swatches[3]}">
              <span class="theme-card-scene">
                <span class="theme-sun"></span>
                <span class="theme-hill one"></span>
                <span class="theme-hill two"></span>
                <span class="theme-swatch-row">${theme.swatches.map((color) => `<i style="background:${color}"></i>`).join("")}</span>
              </span>
              <span class="theme-card-copy">
                <strong>${escapeHtml(theme.title)}</strong>
                <small>${escapeHtml(theme.description)}</small>
              </span>
              ${key === activeTheme ? `<span class="theme-selected">${icon("check")} 当前使用</span>` : `<span class="theme-use">选择这套配色</span>`}
            </button>
          `).join("")}
        </div>
      </div>
      <div class="modal-footer">
        <span class="footer-hint">主题会随旅行数据一起备份</span>
        <button class="button button-ghost" type="button" data-action="close-modal">关闭</button>
      </div>
    `, "modal-wide");
  }

  function openDataMenu() {
    const project = activeProject();
    openModal(`
      ${modalHeader("账号与旅行档案", currentUser ? `当前账号 @${currentUser.accountId}，旅行数据已绑定到你的独立空间。` : "管理账号、旅行数据与备份。", "MY ACCOUNT")}
      <div class="modal-body">
        <div class="memory-stats" style="grid-template-columns:repeat(3,1fr)">
          <div class="memory-stat"><strong>${state.projects.length}</strong><span>旅行项目</span></div>
          <div class="memory-stat"><strong>${state.projects.reduce((sum, entry) => sum + tripDays(entry), 0)}</strong><span>行程天数</span></div>
          <div class="memory-stat"><strong>${state.projects.reduce((sum, entry) => sum + entry.photos.length, 0)}</strong><span>旅行照片</span></div>
        </div>
        <div style="display:grid;gap:9px;margin-top:18px">
          <button class="button button-primary" data-action="export-backup" style="width:100%">${icon("download")} 导出全部旅行数据</button>
          <label class="button button-ghost" style="width:100%;cursor:pointer">${icon("upload")} 导入旅行备份<input id="backupInput" type="file" accept="application/json,.json" hidden></label>
          <button class="button button-ghost" data-action="reset-demo" style="width:100%">${icon("sparkles")} 载入示例旅程</button>
          <button class="button button-danger" data-action="logout" style="width:100%">${icon("back")} 退出当前账号</button>
        </div>
      </div>
      <div class="modal-footer">
        <span class="footer-hint">@${escapeHtml(currentUser?.accountId || "account")} · My Travel Map v${APP_VERSION}</span>
        <button class="button button-ghost" type="button" data-action="close-modal">关闭</button>
      </div>
    `);
  }

  function toast(message, iconText = "✓") {
    const stack = $("#toastStack");
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `<span class="toast-icon">${escapeHtml(iconText)}</span><span>${escapeHtml(message)}</span>`;
    stack.appendChild(node);
    window.setTimeout(() => {
      node.classList.add("removing");
      window.setTimeout(() => node.remove(), 240);
    }, 2600);
  }

  function celebrate() {
    const layer = $("#confettiLayer");
    const colors = ["#e17451", "#e9b86a", "#91a79a", "#17332f", "#f1d5b0"];
    for (let index = 0; index < 26; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[index % colors.length];
      piece.style.setProperty("--duration", `${1.1 + Math.random() * 0.9}s`);
      piece.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
      piece.style.setProperty("--spin", `${360 + Math.random() * 720}deg`);
      piece.style.animationDelay = `${Math.random() * 0.2}s`;
      layer.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2400);
    }
  }

  function closeMobileMenu() {
    document.body.classList.remove("menu-open");
  }

  function handleClick(event) {
    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === "close-modal") {
      if (actionEl.classList.contains("modal-backdrop") && event.target !== actionEl) return;
      closeModal();
      return;
    }

    const project = activeProject();

    switch (action) {
      case "auth-tab":
        switchAuthMode(actionEl.dataset.mode || "login");
        break;
      case "generate-account-id":
        generateAccountId();
        break;
      case "select-place-suggestion":
        selectPlaceSuggestion(actionEl.dataset.placeId);
        break;
      case "use-custom-place":
        if (activePlaceInput) activePlaceInput.dataset.selectedLabel = activePlaceInput.value;
        hidePlaceSuggestions();
        activePlaceInput?.focus();
        break;
      case "logout":
        logoutUser();
        break;
      case "new-project":
        openNewProjectModal();
        break;
      case "choose-scene":
        openScenePicker(project);
        break;
      case "choose-project-cover":
        openCountryCoverModal(actionEl.dataset.projectId);
        break;
      case "select-country-cover": {
        const target = state.projects.find((entry) => entry.id === actionEl.dataset.projectId);
        if (!target) return;
        target.coverCountry = actionEl.dataset.country;
        saveState();
        closeModal();
        render();
        toast(`项目封面已切换为${target.coverCountry}`);
        break;
      }
      case "select-project": {
        const nextProject = state.projects.find((entry) => entry.id === actionEl.dataset.projectId);
        if (!nextProject) return;
        state.activeProjectId = nextProject.id;
        state.activeDayId = nextProject.days[0]?.id || null;
        state.selectedMapItemId = mapPoints(nextProject)[0]?.item.id || null;
        state.photoFilter = "all";
        state.mapAddingMarker = false;
        state.mapProvider = nextProject.mapRegion === "domestic" ? "amap" : "yandex";
        saveState();
        render();
        closeMobileMenu();
        break;
      }
      case "edit-project":
        openEditProjectModal();
        break;
      case "tab":
        state.activeTab = actionEl.dataset.tab || "itinerary";
        saveState();
        render();
        closeMobileMenu();
        window.scrollTo({ top: 0, behavior: "smooth" });
        break;
      case "select-day":
        state.activeDayId = actionEl.dataset.dayId;
        saveState();
        render();
        break;
      case "add-day":
        openAddDayModal(actionEl.dataset.cityId || null);
        break;
      case "add-city":
        openAddCityModal();
        break;
      case "edit-accommodation":
        openAccommodationModal(actionEl.dataset.cityId);
        break;
      case "toggle-city-group": {
        const cityId = actionEl.dataset.cityId;
        state.collapsedCityIds = state.collapsedCityIds || [];
        state.collapsedCityIds = state.collapsedCityIds.includes(cityId)
          ? state.collapsedCityIds.filter((id) => id !== cityId)
          : [...state.collapsedCityIds, cityId];
        saveState();
        render();
        break;
      }
      case "delete-city": {
        const city = project?.cities?.find((entry) => entry.id === actionEl.dataset.cityId);
        if (!city) return;
        const cityDayIds = new Set(project.days.filter((day) => day.cityId === city.id).map((day) => day.id));
        openConfirmModal({
          title: `删除${city.name}？`,
          message: `该城市、${cityDayIds.size} 个日期行程、住宿记录以及对应照片都会被删除。`,
          formType: "delete-city",
          hidden: { cityId: city.id }
        });
        break;
      }
      case "add-item":
        openItemModal(null, actionEl.dataset.dayId || state.activeDayId);
        break;
      case "add-expense":
        openItemModal(null, state.activeDayId, {
          title: "新花费",
          type: "food",
          plannedCost: 0
        });
        break;
      case "edit-item":
        openItemModal(actionEl.dataset.itemId);
        break;
      case "toggle-item": {
        if (!project) return;
        const found = findItem(project, actionEl.dataset.itemId);
        if (!found) return;
        const nextDone = !itemIsDone(found.item);
        found.item.status = nextDone ? "done" : "planned";
        if (nextDone) {
          state.activeDayId = found.day.id;
          celebrate();
          toast(`已完成：${found.item.title}`);
        } else {
          toast("已恢复为待进行", "↺");
        }
        saveState();
        render();
        break;
      }
      case "add-transport-leg":
        addTransportLegRow();
        break;
      case "calculate-sight-route":
        calculateSightRoute(actionEl.closest('form[data-form="item"]'));
        break;
      case "remove-transport-leg": {
        const row = actionEl.closest("[data-transport-row]");
        const rows = $$("#transportLegList [data-transport-row]");
        if (rows.length <= 1) {
          toast("至少保留一段交通", "!");
          return;
        }
        row?.remove();
        reindexTransportLegs();
        break;
      }
      case "select-theme": {
        if (!project) return;
        project.theme = THEMES[actionEl.dataset.theme] ? actionEl.dataset.theme : "forest";
        saveState();
        closeModal();
        render();
        toast(`已切换到「${THEMES[project.theme].title}」配色`);
        break;
      }
      case "select-provider":
        state.mapProvider = actionEl.dataset.provider || "yandex";
        saveState();
        render();
        break;
      case "map-open-city":
        state.mapLevel = "city";
        state.mapCityId = actionEl.dataset.cityId;
        state.mapDayId = null;
        saveState();
        render();
        break;
      case "map-open-day":
        state.mapLevel = "day";
        state.mapDayId = actionEl.dataset.dayId;
        saveState();
        render();
        break;
      case "map-back-overview":
        state.mapLevel = "overview";
        state.mapCityId = null;
        state.mapDayId = null;
        saveState();
        render();
        break;
      case "toggle-marker-mode":
        state.mapAddingMarker = !state.mapAddingMarker;
        saveState();
        render();
        if (state.mapAddingMarker) {
          const details = $("#routeCanvasDetails");
          if (details && !details.open) {
            details.open = true;
            window.setTimeout(() => initTravelMap(activeProject()), 80);
          }
        }
        toast(state.mapAddingMarker ? "请在展开的自绘地图上点击一个位置" : "已退出标记模式", state.mapAddingMarker ? "+" : "✓");
        break;
      case "nearby-places":
        if (project) loadNearbyPlaces(project);
        break;
      case "add-nearby-poi":
        openItemModal(null, state.activeDayId, {
          title: actionEl.dataset.name || "",
          location: actionEl.dataset.address || "",
          lat: actionEl.dataset.lat || "",
          lng: actionEl.dataset.lng || "",
          openingHours: actionEl.dataset.hours || ""
        });
        break;
      case "map-style":
        state.mapStyle = MAP_STYLES[actionEl.dataset.style] ? actionEl.dataset.style : "street";
        saveState();
        render();
        toast(`已切换${MAP_STYLES[state.mapStyle].label}底图`);
        break;
      case "map-zoom-in":
        travelMap?.zoomIn(0.5);
        break;
      case "map-zoom-out":
        travelMap?.zoomOut(0.5);
        break;
      case "fit-map":
        if (project) fitHierarchyMap(project);
        break;
      case "download-schedule":
        downloadSchedule(activeProject());break;
      case "download-poster-png":
        downloadJourneyPoster("png").catch(()=>toast("图片导出失败，请重试","!"));
        break;
      case "download-poster-svg":
        downloadJourneyPoster("svg").catch(()=>toast("地图导出失败，请重试","!"));
        break;
      case "select-map-item": {
        if (!project) return;
        const entries = mapPoints(project);
        const entry = entries.find((item) => item.markerId === actionEl.dataset.markerId) ||
          entries.find((item) => item.item.id === actionEl.dataset.itemId);
        if (!entry) return;
        state.selectedMapItemId = entry.markerId;
        state.activeDayId = entry.day.id;
        state.activeTab = "map";
        saveState();
        render();
        break;
      }
      case "photo-filter":
        state.photoFilter = actionEl.dataset.filter || "all";
        saveState();
        render();
        break;
      case "edit-photo":
        openPhotoCaptionModal(actionEl.dataset.photoId);
        break;
      case "delete-photo": {
        const photo = project?.photos.find((entry) => entry.id === actionEl.dataset.photoId);
        if (!photo) return;
        openConfirmModal({
          title: "删除这张照片？",
          message: `“${photo.caption || "未命名照片"}”会从当前旅行相册与回忆册中移除，此操作不能撤销。`,
          formType: "delete-photo",
          hidden: { photoId: photo.id }
        });
        break;
      }
      case "delete-item": {
        const found = project ? findItem(project, actionEl.dataset.itemId) : null;
        if (!found) return;
        openConfirmModal({
          title: "删除这项安排？",
          message: `“${found.item.title}”会从当天行程、地图与预算中移除。`,
          formType: "delete-item",
          hidden: { itemId: found.item.id }
        });
        break;
      }
      case "delete-project": {
        const targetProject = state.projects.find((entry) => entry.id === actionEl.dataset.projectId) || project;
        if (!targetProject) return;
        openConfirmModal({
          title: "删除整个旅行项目？",
          message: `“${targetProject.title}”中的所有行程、照片与记录都会被删除，此操作不能撤销。`,
          formType: "delete-project",
          hidden: { projectId: targetProject.id }
        });
        break;
      }
      case "reset-demo":
        openConfirmModal({
          title: "载入示例旅程？",
          message: "当前账号中的所有旅行项目会被示例旅程替换。请先导出备份。",
          formType: "reset-demo",
          confirmLabel: "载入示例旅程"
        });
        break;
      case "export-backup":
        exportBackup();
        break;
      case "download-memory":
        downloadMemoryBook();
        break;
      case "print-memory":
        state.activeTab = "memory";
        saveState();
        render();
        window.setTimeout(() => window.print(), 350);
        break;
      case "copy-memory":
        copyMemoryText();
        break;
      default:
        break;
    }
  }

  function addMissingDays(project, startDate, endDate) {
    const range = dateRange(startDate, endDate);
    if (!startDate || !endDate || !range.length) return;
    const rangeSet = new Set(range);
    const photoDayIds = new Set((project.photos || []).map((photo) => photo.dayId));
    const changeDayIds = new Set((project.changes || []).map((change) => change.dayId));
    project.days = project.days.filter((day) => {
      if (rangeSet.has(day.date)) return true;
      const hasEditedTitle = !["待安排的一天", "出发日", "返程日"].includes(day.title);
      const hasContent = (day.items || []).length > 0 ||
        Boolean(String(day.summary || "").trim()) ||
        hasEditedTitle ||
        photoDayIds.has(day.id) ||
        changeDayIds.has(day.id);
      return hasContent;
    });
    project.days.sort((a, b) => (a.date||"").localeCompare(b.date||""));
  }

  async function handleSubmit(event) {
    const authForm = event.target.closest("[data-auth-form]");
    if (authForm) {
      event.preventDefault();
      handleAuthSubmit(authForm);
      return;
    }
    const form = event.target.closest("[data-form]");
    if (!form) return;
    event.preventDefault();
    const type = form.dataset.form;
    if(form.locating){toast("正在定位，请稍后保存","…");return}
    const fd = new FormData(form);
    const devicePin=fd.get("type")==="transport"?null:form.devicePin||null;
    const project = activeProject();

    if (type === "new-project") {
      const startDate = String(fd.get("startDate") || "");
      const endDate = String(fd.get("endDate") || "");
      if (!dateRange(startDate, endDate).length) {
        toast("结束日期需要晚于或等于出发日期", "!");
        return;
      }
      if (form.dataset.saving) return;
      form.dataset.saving = "true";
      const cityRecords = await destinationRecords(fd.get("destination"), form.elements.destination.cityChoices);
      delete form.dataset.saving;
      if (!form.isConnected || !cityRecords.length) return;
      const newProject = {
        id: uid("trip"),
        title: String(fd.get("title") || "").trim(),
        destination: String(fd.get("destination") || "").trim(),
        subtitle: String(fd.get("subtitle") || "").trim() || `${dateRange(startDate, endDate).length} 天旅行计划`,
        startDate,
        endDate,
        budget: parseNumber(fd.get("budget"), 0),
        currency: "CNY",
        travelers: parseNumber(fd.get("travelers"), 1),
        status: "planning",
        mapRegion: /中国|北京|上海|广州|深圳|成都|杭州|重庆|西安|昆明|香港|澳门/.test(String(fd.get("destination") || "")) ? "domestic" : "international",
        theme: String(fd.get("theme") || "forest"),
        cover: null,
        customMapEmbedUrl: String(fd.get("customMapEmbedUrl") || "").trim(),
        customMapOpenUrl: String(fd.get("customMapOpenUrl") || "").trim(),
        cities: cityRecords,
        days: [],
        changes: [],
        photos: [],
        createdAt: todayString()
      };
      state.projects.unshift(newProject);
      state.activeProjectId = newProject.id;
      state.activeDayId = null;
      state.activeTab = "itinerary";
      state.mapProvider = newProject.mapRegion === "domestic" ? "amap" : "yandex";
      saveState();
      closeModal();
      render();
      await flushRemoteState();
      if (!serverSyncFailed) toast("旅行项目已建立，请在城市下添加日期");
      return;
    }

    if (type === "edit-project" && project) {
      const startDate = String(fd.get("startDate") || project.startDate);
      const endDate = String(fd.get("endDate") || project.endDate);
      if (!dateRange(startDate, endDate).length) {
        toast("日期范围不正确", "!");
        return;
      }
      const destination = String(fd.get("destination") || "").trim();
      const choices = form.elements.destination.cityChoices;
      if (form.dataset.saving) return;
      if (destination !== project.destination || choices) {
        form.dataset.saving = "true";
        const updated = await updateDestination(project, destination, choices, form);
        delete form.dataset.saving;
        if (!updated) return;
      }
      project.title = String(fd.get("title") || project.title).trim();
      if (/^\d+ 天旅行计划$/.test(project.subtitle)) project.subtitle = `${calendarDays(startDate, endDate)} 天旅行计划`;
      if (fd.has("subtitle")) project.subtitle = String(fd.get("subtitle") || "").trim();
      project.startDate = startDate;
      project.endDate = endDate;
      project.budget = parseNumber(fd.get("budget"), project.budget);
      project.travelers = parseNumber(fd.get("travelers"), project.travelers);
      project.status = String(fd.get("status") || project.status);
      project.mapRegion = String(fd.get("mapRegion") || project.mapRegion);
      project.theme = String(fd.get("theme") || currentThemeId(project));
      if (fd.has("customMapEmbedUrl")) project.customMapEmbedUrl = String(fd.get("customMapEmbedUrl") || "").trim();
      if (fd.has("customMapOpenUrl")) project.customMapOpenUrl = String(fd.get("customMapOpenUrl") || "").trim();
      addMissingDays(project, startDate, endDate);
      migrateProjectCities(project);
      if (!project.days.some((day) => day.id === state.activeDayId)) state.activeDayId = project.days[0]?.id || null;
      saveState();
      closeModal();
      render();
      await flushRemoteState();
      if (!serverSyncFailed) toast("旅行项目已更新");
      return;
    }

    if (type === "item" && project) {
      const day = findDay(project, String(fd.get("dayId")));
      if (!day) return;
      const itemId = String(fd.get("itemId") || "");
      const found = itemId ? findItem(project, itemId) : null;
      const itemType = String(fd.get("type") || "other");
      if (itemType === "stay") {
        const checkInDate = String(fd.get("checkInDate") || day.date);
        const checkOutDate = String(fd.get("checkOutDate") || "");
        if (!checkOutDate || checkOutDate < checkInDate) {
          toast("退房日期需要晚于入住日期", "!");
          return;
        }
        const stayCity = String(day.city || "").split(/→|->/).pop().trim();
        const duplicate = project.days.flatMap((entry) => entry.items).find((item) =>
          item.type === "stay" && item.id !== itemId && String(item.stayCity || "").trim() === stayCity
        );
        if (duplicate) {
          toast(`${stayCity}已经有一条住宿记录，请直接编辑原记录`, "!");
          return;
        }
      }
      const transportRows = [...event.target.querySelectorAll("#transportLegList [data-transport-row]")];
      const unreadyLocalRow = transportRows.find((row) => {
        const mode = row.querySelector('[data-segment="mode"]')?.value || "other";
        return isLocalTransportMode(mode) && row.dataset.autoReady !== "1";
      });
      if (itemType === "transport" && unreadyLocalRow) {
        scheduleLocalTransportCalculation(unreadyLocalRow);
        toast("本地交通正在计算路线、时间和价格，请稍候再保存", "…");
        return;
      }
      const transportSegments = itemType === "transport" ? await Promise.all(transportRows.map(async (row) => {
        const get = (key) => row.querySelector(`[data-segment="${key}"]`)?.value || "";
        const mode = get("mode") || "other";
        const local = isLocalTransportMode(mode);
        const manualAmount = parseNumber(get("cost"), 0);
        const manualCurrency = normalizeCurrency(get("costCurrency") || project.currency || "CNY");
        const conversion = local ? null : await convertToCny(manualAmount, manualCurrency);
        const segment = {
          mode,
          startTime: local ? row.dataset.startTime || "" : get("startTime"),
          endTime: local ? row.dataset.endTime || "" : get("endTime"),
          from: get("from").trim(),
          to: get("to").trim(),
          fromTimezone: get("fromTimezone"),
          toTimezone: get("toTimezone"),
          fromLat: get("fromLat"),
          fromLng: get("fromLng"),
          toLat: get("toLat"),
          toLng: get("toLng"),
          fromCity: get("fromCity"),
          toCity: get("toCity"),
          fromCountry: get("fromCountry"),
          toCountry: get("toCountry"),
          fromCurrency: normalizeCurrency(get("fromCurrency") || "CNY"),
          toCurrency: normalizeCurrency(get("toCurrency") || "CNY"),
          costOriginal: local ? parseNumber(row.dataset.localPrice, 0) : manualAmount,
          costCurrency: local ? normalizeCurrency(row.dataset.localCurrency || get("fromCurrency") || "USD") : manualCurrency,
          costCny: local ? parseNumber(row.dataset.cnyPrice, 0) : conversion.cny,
          localCurrency: local ? normalizeCurrency(row.dataset.localCurrency || get("fromCurrency") || "USD") : manualCurrency,
          localPrice: local ? parseNumber(row.dataset.localPrice, 0) : null,
          exchangeRate: local ? parseNumber(row.dataset.exchangeRate, 0) : conversion.rate,
          exchangeRateDate: local ? row.dataset.exchangeRateDate || todayString() : conversion.date,
          exchangeSource: local ? row.dataset.calculationSource || "" : conversion.source,
          calculationSource: local ? row.dataset.calculationSource || "" : conversion.source || "手动票价",
          routeDistanceKm: local ? parseNumber(row.dataset.routeDistanceKm, 0) : null,
          navigationLegs: local ? row._navigationLegs || [] : []
        };
        if (local) {
          return {
            ...segment,
            durationMinutes: parseNumber(row.dataset.durationMinutes, 0),
            timezoneDiffMinutes: 0,
            fromUtcOffset: null,
            toUtcOffset: null,
            autoCalculated: true
          };
        }
        const timing = calculateTransportTiming(segment, day.date);
        return {
          ...segment,
          durationMinutes: timing.durationMinutes,
          timezoneDiffMinutes: timing.timezoneDiffMinutes,
          fromUtcOffset: timing.fromOffset,
          toUtcOffset: timing.toOffset,
          autoCalculated: false
        };
      })) : [];
      if (itemType === "transport" && !transportSegments.some((segment) => segment.startTime)) {
        toast("多段交通中至少需要填写一个开始时间", "!");
        return;
      }
      const segmentDuration = transportSegments.reduce((sum, segment) => sum + Number(segment.durationMinutes || 0), 0);
      const segmentCost = transportSegments.reduce((sum, segment) => sum + Number(segment.costCny || 0), 0);
      const priceAmount = ["sight", "shopping"].includes(itemType) ? parseNumber(fd.get("plannedCost"), 0) : 0;
      const priceCurrency = normalizeCurrency(fd.get("priceCurrency") || found?.item.plannedCurrency || project.currency || "CNY");
      const priceConversion = ["sight", "shopping"].includes(itemType)
        ? await convertToCny(priceAmount, priceCurrency)
        : { cny: 0, rate: 1, date: todayString(), source: "" };
      const autoTransportTitle = transportSegments.map((segment) => [segment.from, segment.to].filter(Boolean).join(" → ")).filter(Boolean).join(" / ") || "多段交通";
      const firstSegment = transportSegments[0];
      const lastSegment = transportSegments[transportSegments.length - 1];
      const locationValue = String(fd.get("location") || "").trim();
      let resolvedLat = String(fd.get("lat") || "").trim();
      let resolvedLng = String(fd.get("lng") || "").trim();
      let resolvedCountry = String(fd.get("country") || "").trim();
      const linkedPin = devicePin || parseMapLinkCoordinates(fd.get("sightLocationLink")) || parseMapLinkCoordinates(locationValue);
      if (linkedPin) {
        resolvedLat = linkedPin.lat;
        resolvedLng = linkedPin.lng;
      }
      if (itemType!=="sight" && !devicePin && locationValue && (!resolvedLat || !resolvedLng)) {
        const filter = itemType === "food" ? "food" : itemType === "sight" ? "attraction" : itemType === "shopping" ? "shopping" : "";
        const geocoded = await searchRemotePlaces(locationValue, filter || "attraction");
        if (geocoded[0]) {
          resolvedLat = geocoded[0].lat;
          resolvedLng = geocoded[0].lng;
          resolvedCountry = resolvedCountry || geocoded[0].country || "";
        }
      }
      const itemData = {
        id: found?.item.id || uid("item"),
        time: itemType === "transport" ? firstSegment?.startTime || String(fd.get("time") || "") : String(fd.get("time") || ""),
        endTime: itemType === "transport" ? lastSegment?.endTime || "" : "",
        type: itemType,
        subtype: itemType === "transport" ? firstSegment?.mode || "other" : "",
        transportSegments,
        title: String(fd.get("title") || "").trim() || (itemType === "transport" ? autoTransportTitle : itemType === "sight" ? locationValue || (devicePin?"现场景点":"") : ""),
        location: locationValue || (itemType === "transport" ? [firstSegment?.from, lastSegment?.to].filter(Boolean).join(" → ") : ""),
        notes: String(fd.get("notes") || "").trim(),
        plannedCost: itemType === "transport" ? segmentCost : priceAmount,
        plannedCurrency: itemType === "transport" ? "CNY" : ["sight", "shopping"].includes(itemType) ? priceCurrency : "",
        plannedCostCny: itemType === "transport" ? segmentCost : priceConversion.cny,
        exchangeRate: priceConversion.rate,
        exchangeRateDate: priceConversion.date,
        exchangeSource: priceConversion.source,
        actualCost: 0,
        plannedDuration: itemType === "transport" ? segmentDuration : 0,
        actualDuration: 0,
        status: found?.item.status || "planned",
        devicePin,
        lat: resolvedLat,
        lng: resolvedLng,
        country: itemType === "transport" ? firstSegment?.fromCountry || "" : resolvedCountry,
        mapLink: itemType !== "transport" ? String(fd.get("sightLocationLink") || "").trim() : "",
        purchaseItem: itemType === "shopping" ? String(fd.get("purchaseItem") || "").trim() : ""
      };
      if (found) {
        if (found.day.id !== day.id) {
          found.day.items = found.day.items.filter((entry) => entry.id !== itemData.id);
          day.items.push(itemData);
        } else {
          Object.assign(found.item, itemData);
        }
      } else {
        day.items.push(itemData);
      }
      state.activeDayId = day.id;
      state.selectedMapItemId = itemData.id;
      saveState();
      closeModal();
      render();
      toast(found ? "行程安排已保存" : "已添加一项行程安排");
      return;
    }

    if (type === "add-city" && project) {
      const name = String(fd.get("name") || "").trim();
      if (!name) return;
      if (project.cities.some((city) => normalizeSearch(city.name) === normalizeSearch(name))) {
        toast("这个城市已经在行程中", "!");
        return;
      }
      const selectedCountry = String(fd.get("country") || "").trim();
      const choice = form.elements.namedItem("name").selectedCity;
      const city = await resolveCityRecord(name, selectedCountry, choice);
      project.cities.push(city);
      project.destination = project.cities.map(c => c.name).join(" / ");
      saveState();
      closeModal();
      render();
      toast(`已添加城市：${city.name}`);
      return;
    }

    if (type === "day" && project) {
      const date = String(fd.get("date") || "");
      const cityId = String(fd.get("cityId") || "");
      const city = project.cities.find((entry) => entry.id === cityId);
      if (!date || !city) return;
      if (date < project.startDate || date > project.endDate) {
        toast("日期需要位于整个旅行周期内", "!");
        return;
      }
      if (project.days.some((entry) => entry.cityId === city.id && entry.date === date)) {
        toast(`${city.name}在${formatDate(date)}已经有一天行程`, "!");
        return;
      }
      const day = {
        id: uid("day"),
        cityId: city.id,
        date,
        city: city.name,
        country: city.country || "",
        title: String(fd.get("title") || "待安排的一天").trim(),
        summary: String(fd.get("summary") || "").trim(),
        weather: { icon: "☀", temp: "--°", desc: "天气待确认" },
        items: []
      };
      project.days.push(day);
      project.days.sort((a, b) => (a.date||"").localeCompare(b.date||""));
      state.activeDayId = day.id;
      saveState();
      closeModal();
      render();
      toast(`已为${city.name}添加${formatDate(date)}`);
      return;
    }

    if (type === "accommodation" && project) {
      const city = project.cities.find((entry) => entry.id === String(fd.get("cityId")));
      if (!city) return;
      const checkInDate = String(fd.get("checkInDate") || "");
      const checkOutDate = String(fd.get("checkOutDate") || "");
      if (!checkInDate || !checkOutDate || checkOutDate <= checkInDate) {
        toast("退房日期需要晚于入住日期", "!");
        return;
      }
      const accommodationAddress = String(fd.get("address") || "").trim();
      let accommodationLat = String(fd.get("lat") || "").trim();
      let accommodationLng = String(fd.get("lng") || "").trim();
      const hotelPin = devicePin || parseMapLinkCoordinates(accommodationAddress);
      if (hotelPin) {
        accommodationLat = hotelPin.lat;
        accommodationLng = hotelPin.lng;
      }
      if (!devicePin && accommodationAddress && (!accommodationLat || !accommodationLng)) {
        const geocoded = await searchRemotePlaces(accommodationAddress, "lodging");
        if (geocoded[0]) {
          accommodationLat = geocoded[0].lat;
          accommodationLng = geocoded[0].lng;
        }
      }
      const accommodationCurrency = normalizeCurrency(fd.get("currency") || city.accommodation?.currency || project.currency || "CNY");
      const accommodationCost = parseNumber(fd.get("plannedCost"), 0);
      const accommodationConversion = await convertToCny(accommodationCost, accommodationCurrency);
      city.accommodation = {
        id: city.accommodation?.id || uid("stay"),
        hotelName: String(fd.get("hotelName") || "").trim(),
        address: accommodationAddress,
        devicePin,
        lat: accommodationLat,
        lng: accommodationLng,
        checkInDate,
        checkOutDate,
        plannedCost: accommodationCost,
        currency: accommodationCurrency,
        plannedCostCny: accommodationConversion.cny,
        exchangeRate: accommodationConversion.rate,
        exchangeRateDate: accommodationConversion.date,
        exchangeSource: accommodationConversion.source,
        bookingInfo: String(fd.get("bookingInfo") || "").trim(),
        notes: String(fd.get("notes") || "").trim()
      };
      saveState();
      closeModal();
      render();
      toast(`${city.name}住宿已保存`);
      return;
    }

    if (type === "delete-city" && project) {
      const cityId = String(fd.get("cityId"));
      const cityDayIds = new Set(project.days.filter((day) => day.cityId === cityId).map((day) => day.id));
      project.cities = project.cities.filter((city) => city.id !== cityId);
      project.destination = project.cities.map(c => c.name).join(" / ");
      if (!project.cities.some(c => c.country === project.coverCountry)) delete project.coverCountry;
      project.days = project.days.filter((day) => day.cityId !== cityId);
      project.changes = project.changes.filter((change) => !cityDayIds.has(change.dayId));
      project.photos = project.photos.filter((photo) => !cityDayIds.has(photo.dayId));
      if (!project.days.some((day) => day.id === state.activeDayId)) state.activeDayId = project.days[0]?.id || null;
      saveState();
      closeModal();
      render();
      toast("城市及其内容已删除", "−");
      return;
    }

    if (type === "photo-caption" && project) {
      const photo = project.photos.find((entry) => entry.id === String(fd.get("photoId")));
      if (photo) photo.caption = String(fd.get("caption") || "").trim();
      saveState();
      closeModal();
      render();
      toast("照片说明已保存");
      return;
    }

    if (type === "delete-photo" && project) {
      const photoId = String(fd.get("photoId"));
      project.photos = project.photos.filter((photo) => photo.id !== photoId);
      saveState();
      closeModal();
      render();
      toast("照片已删除", "−");
      return;
    }

    if (type === "delete-item" && project) {
      const itemId = String(fd.get("itemId"));
      project.days.forEach((day) => {
        day.items = day.items.filter((item) => item.id !== itemId);
      });
      if (state.selectedMapItemId === itemId) state.selectedMapItemId = mapPoints(project)[0]?.item.id || null;
      saveState();
      closeModal();
      render();
      toast("行程安排已删除", "−");
      return;
    }

    if (type === "delete-project" && project) {
      const projectId = String(fd.get("projectId"));
      state.projects = state.projects.filter((entry) => entry.id !== projectId);
      const current = state.projects.find((entry) => entry.id === state.activeProjectId) || state.projects[0] || null;
      state.activeProjectId = current?.id || null;
      state.activeDayId = current?.days.some((day) => day.id === state.activeDayId) ? state.activeDayId : current?.days[0]?.id || null;
      state.selectedMapItemId = current ? mapPoints(current)[0]?.item.id || null : null;
      if (!current) state.activeTab = "itinerary";
      saveState();
      closeModal();
      render();
      toast("旅行项目已删除", "−");
      return;
    }

    if (type === "reset-demo") {
      state = seedState();
      saveState();
      closeModal();
      render();
      toast("示例数据已恢复");
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function resizeImageFile(file, maxSide = 1400, quality = 0.8) {
    const source = await readFileAsDataUrl(file);
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        let width = image.naturalWidth || image.width;
        let height = image.naturalHeight || image.height;
        const scale = Math.min(1, maxSide / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        context.fillStyle = "#f4f0e8";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.onerror = () => resolve(source);
      image.src = source;
    });
  }

  async function handlePhotoFiles(fileList) {
    const project = activeProject();
    if (!project) return;
    const files = [...(fileList || [])].filter((file) => file.type.startsWith("image/"));
    if (!files.length) {
      toast("请选择 JPG、PNG 或 WEBP 图片", "!");
      return;
    }
    toast(`正在整理 ${files.length} 张照片…`, "…");
    const day = activeDay();
    for (const file of files.slice(0, 12)) {
      try {
        const src = await resizeImageFile(file);
        project.photos.unshift({
          id: uid("photo"),
          src,
          caption: file.name.replace(/\.[^.]+$/, "") || "旅途中的新片段",
          dayId: day?.id || project.days[0]?.id || null,
          createdAt: todayString()
        });
      } catch (error) {
        console.warn("Photo upload failed:", error);
      }
    }
    state.photoFilter = "all";
    saveState();
    render();
    toast(`${files.length} 张照片已放入旅途相册`);
  }

  function downloadBlob(content, filename, mime = "text/plain;charset=utf-8") {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function safeFilename(value) {
    return String(value || "my-travel-memory").replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, " ").trim();
  }

  function exportBackup() {
    const content = JSON.stringify(state, null, 2);
    downloadBlob(content, `my-travel-map-backup-${todayString()}.json`, "application/json;charset=utf-8");
    toast("全部旅行数据已导出");
  }

  function importBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed || !Array.isArray(parsed.projects) || !parsed.projects.length) {
          throw new Error("Invalid backup");
        }
        const next = {
          ...seedState(),
          ...parsed,
          version: APP_VERSION
        };
        state = next;
        if (!state.projects.some((project) => project.id === state.activeProjectId)) {
          state.activeProjectId = state.projects[0].id;
        }
        const project = activeProject();
        state.activeDayId = project?.days.some((day) => day.id === state.activeDayId)
          ? state.activeDayId
          : project?.days[0]?.id || null;
        saveState();
        closeModal();
        render();
        toast("旅行备份已导入");
      } catch (error) {
        console.error(error);
        toast("备份文件无法读取", "!");
      }
    };
    reader.readAsText(file);
  }

  async function fetchAsDataUrl(url) {
    if (!url) return "";
    if (url.startsWith("data:")) return url;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.warn("Unable to inline image for export:", url, error);
      const placeholder = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><linearGradient id="g"><stop stop-color="#17332f"/><stop offset="1" stop-color="#e17451"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><text x="600" y="410" text-anchor="middle" fill="rgba(255,255,255,.8)" font-family="Georgia" font-size="44">My Travel Map</text></svg>`;
      return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(placeholder)}`;
    }
  }

  function buildSocialCopy(project) {
    const costs = projectCosts(project);
    const dayLines = project.days.slice(0, 9).map((day, index) => {
      const highlights = day.items.slice(0, 3).map((item) => item.title).join("、");
      return `DAY ${tripDayLabel(project, day)}｜${day.city}｜${highlights || day.title}`;
    }).join("\n");
    return `${project.title}\n${formatRange(project.startDate, project.endDate)} · ${project.destination}\n\n${project.subtitle || ""}\n\n${dayLines}\n\n这一程走了 ${tripDays(project)} 天、${buildCityGroups(project).length} 座城市，记录了 ${costs.items.length} 个行程片段和 ${project.photos.length} 张照片。\n\n#MyTravelMap #旅行记录 #${project.destination.replaceAll(" / ", "")}`;
  }

  async function copyMemoryText() {
    const project = activeProject();
    if (!project) return;
    const text = buildSocialCopy(project);
    try {
      await navigator.clipboard.writeText(text);
      toast("自媒体文案已复制");
    } catch (error) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
      toast("自媒体文案已复制");
    }
  }

  function buildMemoryExportHtml(project, imageMap) {
    const costs = projectCosts(project);
    const cities = new Set(project.days.map((day) => day.city)).size;
    const cover = imageMap[projectCover(project)] || "";
    const dayHtml = project.days.map((day, index) => {
      const photo = project.photos.find((entry) => entry.dayId === day.id);
      const highlights = day.items.slice(0, 4).map((item) => `<span>${escapeHtml(item.title)}</span>`).join("");
      return `<article class="day">
        <div class="day-no">${tripDayLabel(project, day)}</div>
        <div class="day-copy">
          <small>${escapeHtml(formatFullDate(day.date))} · ${escapeHtml(day.city)}</small>
          <h3>${escapeHtml(day.title)}</h3>
          <p>${escapeHtml(day.summary || day.items.map((item) => item.title).join(" · "))}</p>
          <div class="chips">${highlights}</div>
        </div>
        ${photo ? `<img class="day-photo" src="${attr(imageMap[photo.src] || photo.src)}" alt="${attr(photo.caption || day.title)}">` : ""}
      </article>`;
    }).join("");
    const photoHtml = project.photos.map((photo) => `<figure><img src="${attr(imageMap[photo.src] || photo.src)}" alt="${attr(photo.caption || "")}"><figcaption>${escapeHtml(photo.caption || "")}</figcaption></figure>`).join("");
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(project.title)} · 旅行回忆册</title>
<style>
:root{--ink:#1d2b28;--muted:#74807b;--paper:#f6f1e8;--forest:#17332f;--terra:#e17451;--sand:#e9b86a}*{box-sizing:border-box}body{margin:0;background:#e8e2d8;color:var(--ink);font-family:"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.65}.page{max-width:1100px;margin:32px auto;background:#fdfaf3;box-shadow:0 30px 80px rgba(20,40,35,.16)}.cover{min-height:560px;position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:64px;color:#fff;overflow:hidden;isolation:isolate;background:var(--forest)}.cover img{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover}.cover:after{position:absolute;inset:0;z-index:-1;content:"";background:linear-gradient(0deg,rgba(9,28,24,.92),rgba(9,28,24,.05) 70%)}.label{color:var(--sand);font-size:11px;letter-spacing:3px;font-weight:700}.cover h1{max-width:800px;margin:14px 0 0;font-family:Georgia,"Songti SC",serif;font-size:72px;line-height:1;font-weight:400;letter-spacing:-2px}.cover p{color:rgba(255,255,255,.66);font-size:13px}.section{padding:52px 60px;border-bottom:1px solid rgba(29,43,40,.1)}.kicker{color:var(--terra);font-size:10px;font-weight:700;letter-spacing:2px}.section h2{margin:7px 0 25px;font-family:Georgia,"Songti SC",serif;font-size:38px;font-weight:500}.stats{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid rgba(29,43,40,.1);border-radius:16px;overflow:hidden}.stat{padding:24px;border-right:1px solid rgba(29,43,40,.1)}.stat:last-child{border:0}.stat strong{display:block;font-family:Georgia,serif;font-size:32px;font-weight:500}.stat span{font-size:11px;color:var(--muted)}.day{display:grid;grid-template-columns:70px minmax(0,1fr) 250px;gap:24px;padding:28px 0;border-top:1px solid rgba(29,43,40,.1)}.day-no{font-family:Georgia,serif;font-size:36px;color:var(--terra)}.day-copy small{color:var(--muted);font-size:11px}.day-copy h3{margin:5px 0 8px;font-family:Georgia,"Songti SC",serif;font-size:24px;font-weight:500}.day-copy p{margin:0;color:var(--muted);font-size:13px}.chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}.chips span{padding:4px 8px;border-radius:6px;background:#efebe2;font-size:10px}.day-photo{width:100%;height:160px;object-fit:cover;border-radius:12px}.gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.gallery figure{margin:0;position:relative;height:250px;overflow:hidden;border-radius:12px}.gallery figure:first-child{grid-column:span 2}.gallery img{width:100%;height:100%;object-fit:cover}.gallery figcaption{position:absolute;inset:auto 12px 10px;color:#fff;font-family:Georgia,serif;font-size:15px;text-shadow:0 2px 8px rgba(0,0,0,.55)}.changes{display:grid;grid-template-columns:1fr 1fr;gap:12px}.change{padding:20px;border:1px solid rgba(29,43,40,.1);border-radius:12px}.change small{color:var(--terra);font-size:9px}.change h4{margin:4px 0;font-size:16px}.change p{margin:0;color:var(--muted);font-size:12px}.footer{display:flex;justify-content:space-between;padding:30px 60px;background:var(--forest);color:rgba(255,255,255,.55);font-size:11px}.footer strong{color:#fff;font-family:Georgia,serif;font-size:18px}@media(max-width:700px){.page{margin:0}.cover{min-height:500px;padding:30px}.cover h1{font-size:48px}.section{padding:32px 22px}.stats{grid-template-columns:1fr 1fr}.stat:nth-child(2){border-right:0}.day{grid-template-columns:50px 1fr}.day-photo{display:none}.gallery{grid-template-columns:1fr 1fr}.gallery figure:first-child{grid-column:span 2}.changes{grid-template-columns:1fr}.footer{padding:24px 22px;gap:12px;flex-direction:column}}@media print{body{background:#fff}.page{margin:0;box-shadow:none}.cover,.day,.change{break-inside:avoid}}
</style>
</head>
<body>
<main class="page">
  <header class="cover">
    <img src="${attr(cover)}" alt="${attr(project.destination)}">
    <span class="label">MY TRAVEL MEMORY · ${escapeHtml(formatRange(project.startDate, project.endDate))}</span>
    <h1>${escapeHtml(project.title)}</h1>
    <p>${escapeHtml(project.subtitle || "")} · ${escapeHtml(project.destination)}</p>
  </header>
  <section class="section">
    <div class="kicker">THE JOURNEY AT A GLANCE</div>
    <h2>这一程，被好好记住了</h2>
    <div class="stats">
      <div class="stat"><strong>${tripDays(project)}</strong><span>旅行天数</span></div>
      <div class="stat"><strong>${cities}</strong><span>走过的城市</span></div>
      <div class="stat"><strong>${costs.items.length}</strong><span>行程与体验</span></div>
      <div class="stat"><strong>${project.photos.length}</strong><span>留下的照片</span></div>
    </div>
  </section>
  <section class="section">
    <div class="kicker">DAY BY DAY</div>
    <h2>每一天，都有它的故事</h2>
    ${dayHtml}
  </section>
  ${photoHtml ? `<section class="section"><div class="kicker">PHOTO NOTES</div><h2>光线替我们记住了</h2><div class="gallery">${photoHtml}</div></section>` : ""}
  <footer class="footer"><strong>My Travel Map</strong><span>生成于 ${escapeHtml(formatFullDate(todayString()))} · 把世界收进自己的地图</span></footer>
</main>
</body>
</html>`;
  }

  async function downloadMemoryBook() {
    const project = activeProject();
    if (!project) return;
    toast("正在生成完整回忆册…", "…");
    const sources = [...new Set([projectCover(project), ...project.photos.map((photo) => photo.src)])];
    const pairs = await Promise.all(sources.map(async (source) => [source, await fetchAsDataUrl(source)]));
    const imageMap = Object.fromEntries(pairs);
    const html = buildMemoryExportHtml(project, imageMap);
    downloadBlob(html, `${safeFilename(project.title)}-旅行回忆册.html`, "text/html;charset=utf-8");
    toast("回忆册已下载，可直接打开或打印为 PDF");
  }

  function setAuthMessage(message = "", type = "") {
    const node = $("#authMessage");
    if (!node) return;
    node.textContent = message;
    node.classList.toggle("success", type === "success");
  }

  function switchAuthMode(mode = "login") {
    const register = mode === "register";
    $$(".auth-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));
    $('[data-auth-form="login"]')?.classList.toggle("hidden", register);
    $('[data-auth-form="register"]')?.classList.toggle("hidden", !register);
    const kicker = $("#authFormKicker");
    const title = $("#authFormTitle");
    const desc = $("#authFormDesc");
    if (kicker) kicker.textContent = register ? "CREATE YOUR ACCOUNT" : "WELCOME BACK";
    if (title) title.textContent = register ? "建立属于你的旅行空间" : "回到你的旅行地图";
    if (desc) desc.textContent = register
      ? "创建一个唯一账号 ID，从今天开始收藏你的每一次旅行。"
      : "使用你的账号 ID 和密码继续上次的旅程。";
    setAuthMessage("");
    window.setTimeout(() => {
      const selector = register ? '[data-auth-form="register"] input[name="accountId"]' : '[data-auth-form="login"] input[name="accountId"]';
      $(selector)?.focus();
    }, 40);
  }

  function generateAccountId() {
    const adjectives = ["wander", "sunny", "blue", "slow", "wild", "maple", "north", "coast"];
    const nouns = ["trip", "road", "trail", "cloud", "island", "journey", "compass", "story"];
    const random = Math.floor(Math.random() * 9000 + 1000);
    const id = `${adjectives[Math.floor(Math.random() * adjectives.length)]}_${nouns[Math.floor(Math.random() * nouns.length)]}${random}`;
    const input = $('#authFormTitle')?.closest(".auth-card")?.querySelector('[data-auth-form="register"] input[name="accountId"]');
    if (input) {
      input.value = id;
      input.focus();
      input.select();
    }
    setAuthMessage(`已生成账号 ID：${id}`, "success");
  }

  function applyAccountUI() {
    if (!currentUser) return;
    const avatar = $("#profileAvatar");
    const name = $("#profileName");
    const account = $("#profileAccount");
    if (avatar) avatar.textContent = (currentUser.displayName || currentUser.accountId || "M").trim().slice(0, 1).toUpperCase();
    if (name) name.textContent = currentUser.displayName || currentUser.accountId;
    if (account) account.textContent = `@${currentUser.accountId}`;
  }

  function showAuthScreen(mode = "login", message = "") {
    document.body.classList.add("auth-locked");
    const screen = $("#authScreen");
    screen?.classList.remove("hidden");
    switchAuthMode(mode);
    if (message) setAuthMessage(message);
  }

  function enterApp() {
    document.body.classList.remove("auth-locked");
    $("#authScreen")?.classList.add("hidden");
    applyAccountUI();
    render();
    window.setTimeout(() => ensureAllCityMetadata(), 250);
  }

  async function handleAuthSubmit(form) {
    const mode = form.dataset.authForm;
    const fd = new FormData(form);
    const accountId = String(fd.get("accountId") || "").trim();
    const password = String(fd.get("password") || "");
    const button = form.querySelector('button[type="submit"]');
    if (mode === "register") {
      const confirmPassword = String(fd.get("confirmPassword") || "");
      if (password !== confirmPassword) {
        setAuthMessage("两次输入的密码不一致");
        return;
      }
    }
    setAuthMessage("");
    if (button) {
      button.disabled = true;
      button.dataset.originalText = button.innerHTML;
      button.innerHTML = mode === "register" ? "正在创建账号…" : "正在登录…";
    }
    try {
      const payload = await apiRequest(`/api/${mode}`, {
        method: "POST",
        body: JSON.stringify({
          accountId,
          password,
          displayName: mode === "register" ? String(fd.get("displayName") || "").trim() : undefined
        })
      });
      currentUser = payload.user;
      state = normalizeState(payload.state);
      try {
        localStorage.setItem(accountCacheKey(currentUser.accountId), JSON.stringify(state));
      } catch (error) {
        console.warn("Unable to cache account state:", error);
      }
      if (state.projects.length) saveState();
      enterApp();
      toast(mode === "register" ? `账号 @${currentUser.accountId} 已创建` : `欢迎回来，${currentUser.displayName}`);
      if (state.projects.length) flushRemoteState();
    } catch (error) {
      setAuthMessage(error.message || "登录失败，请重试");
    } finally {
      if (button) {
        button.disabled = false;
        button.innerHTML = button.dataset.originalText || (mode === "register" ? "创建我的账号 <span>→</span>" : "登录我的旅行地图 <span>→</span>");
      }
    }
  }

  async function logoutUser() {
    try {
      await flushRemoteState();
      await apiRequest("/api/logout", { method: "POST", body: "{}" });
    } catch (error) {
      console.warn("Logout request failed:", error);
    }
    currentUser = null;
    state = createEmptyState();
    closeModal();
    showAuthScreen("login", "你已安全退出账号");
  }

  async function bootApplication() {
    try {
      const session = await apiRequest("/api/session");
      if (!session.user) {
        showAuthScreen("login");
        return;
      }
      currentUser = session.user;
      const payload = await apiRequest("/api/state");
      state = normalizeState(payload.state);
      if (state.projects.length) saveState();
      enterApp();
    } catch (error) {
      if (error.status !== 401) {
        showAuthScreen("login", "账号服务尚未启动，请使用 start.command 运行正式版");
      } else {
        showAuthScreen("login");
      }
    }
  }

  function updateInlineField(scope, id, field, value) {
    if (scope === "project") {
      const project = state.projects.find((entry) => entry.id === id);
      if (project && ["title", "subtitle"].includes(field)) project[field] = value;
      return;
    }
    if (scope === "day") {
      for (const project of state.projects) {
        const day = project.days.find((entry) => entry.id === id);
        if (!day) continue;
        if (field === "weatherTemp" || field === "weatherDesc") {
          day.weather = day.weather || { icon: "☀", temp: "--°", desc: "天气待确认" };
          day.weather[field === "weatherTemp" ? "temp" : "desc"] = value;
        } else if (field === "city") {
          day.city = value;
          const cityNames = splitCityNames(value);
          if (cityNames.length === 1) {
            let city = project.cities.find((entry) => normalizeSearch(entry.name) === normalizeSearch(cityNames[0]));
            if (!city) {
              city = createCityRecord(cityNames[0]);
              project.cities.push(city);
            }
            day.cityId = city.id;
            day.country = city.country || day.country || "";
          } else {
            cityNames.forEach((cityName) => {
              if (!project.cities.some((entry) => normalizeSearch(entry.name) === normalizeSearch(cityName))) {
                project.cities.push(createCityRecord(cityName));
              }
            });
            day.cityId = null;
          }
        } else if (["title", "summary"].includes(field)) {
          day[field] = value;
        }
        return;
      }
      return;
    }
    if (scope === "item") {
      for (const project of state.projects) {
        for (const day of project.days) {
          const item = day.items.find((entry) => entry.id === id);
          if (!item) continue;
          if (["title", "location", "notes", "time"].includes(field)) item[field] = value;
          return;
        }
      }
      return;
    }
    if (scope === "photo") {
      for (const project of state.projects) {
        const photo = (project.photos || []).find((entry) => entry.id === id);
        if (!photo) continue;
        if (field === "caption") photo.caption = value;
        return;
      }
    }
  }

  function startInlineEdit(element) {
    if (!element || element.isContentEditable) return;
    element.dataset.originalText = element.textContent || "";
    element.dataset.originalPlaceholder = element.classList.contains("is-placeholder") ? "1" : "0";
    element.contentEditable = "true";
    element.spellcheck = true;
    element.classList.add("inline-editing");
    element.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(element);
    range.collapse(false);
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  async function finishInlineEdit(element, cancelled = false) {
    if (!element || !element.classList.contains("inline-editing")) return;
    const original = element.dataset.originalText ?? element.textContent ?? "";
    let value = String(element.innerText ?? element.textContent ?? "").replace(/\u00a0/g, " ");
    if (!element.dataset.multiline) value = value.replace(/\s+/g, " ").trim();
    else value = value.replace(/\n{3,}/g, "\n\n").trim();
    element.removeAttribute("contenteditable");
    element.classList.remove("inline-editing");
    if (cancelled) {
      element.textContent = original;
      return;
    }
    const scope = element.dataset.scope;
    const id = element.dataset.id;
    const field = element.dataset.field;
    if (["project", "day", "item"].includes(scope) && ["title", "destination"].includes(field) && !value) {
      toast("这个名称不能为空", "!");
      element.textContent = original;
      return;
    }
    if (value === original && element.dataset.originalPlaceholder !== "1") return;
    if (scope === "project" && field === "destination") {
      const project = state.projects.find(entry => entry.id === id);
      if (!project || !await updateDestination(project, value)) {
        element.textContent = original;
        return;
      }
    } else {
      updateInlineField(scope, id, field, value);
    }
    saveState();
    render();
    toast("文字已更新并同步");
  }

  function handleDoubleClick(event) {
    const editable = event.target.closest("[data-inline-edit]");
    if (editable) {
      event.preventDefault();
      event.stopPropagation();
      startInlineEdit(editable);
      return;
    }
    const card = event.target.closest(".plan-card[data-item-id]");
    if (card && !event.target.closest("a, button")) {
      event.preventDefault();
      openItemModal(card.dataset.itemId);
    }
  }

  function bindStaticEvents() {
    $("#newProjectBtn")?.addEventListener("click", openNewProjectModal);
    $("#newTripCard")?.addEventListener("click", openNewProjectModal);
    $("#dataMenuBtn")?.addEventListener("click", openDataMenu);
    $("#projectSettingsBtn")?.addEventListener("click", openEditProjectModal);
    $("#themeBtn")?.addEventListener("click", openThemeModal);
    $("#mobileMenuBtn")?.addEventListener("click", () => document.body.classList.toggle("menu-open"));
    $("#scrim")?.addEventListener("click", closeMobileMenu);
    $("#travelModeBtn")?.addEventListener("click", () => {
      state.travelMode = !state.travelMode;
      saveState();
      render();
      toast(state.travelMode ? "行中模式已开启：可随时调整当下安排" : "行中模式已关闭", state.travelMode ? "●" : "○");
    });

    document.addEventListener("click", handleClick);
    document.addEventListener("submit", handleSubmit);

    document.addEventListener("input", (event) => {
      const input = event.target.closest?.("[data-place-autocomplete]");
      if (input) {
        if (input.dataset.selectedLabel && input.value !== input.dataset.selectedLabel) clearSelectedPlace(input);
        showPlaceSuggestions(input);
      }
      const transportRow = event.target.closest?.("[data-transport-row]");
      if (transportRow) updateTransportTimeSummary(transportRow);
      const itemForm = event.target.closest?.('form[data-form="item"]');
      if (itemForm && ["title", "location", "lat", "lng", "type"].some((name) => event.target.name === name)) {
        const destination = itemForm.querySelector("[data-sight-destination]");
        if (destination) destination.textContent = itemForm.querySelector('input[name="location"]')?.value || "先填写景点地址";
      }
      const accommodationForm = event.target.closest?.('form[data-form="accommodation"]');
      if (accommodationForm) updateAccommodationMapPreview(accommodationForm);
    });

    document.addEventListener("focusin", (event) => {
      const input = event.target.closest?.("[data-place-autocomplete]");
      if (input && input.dataset.placeFilter!=="attraction") showPlaceSuggestions(input);
    });

    document.addEventListener("focusout", (event) => {
      if (event.target.closest?.("[data-place-autocomplete]")) {
        if (!event.target.dataset.selectedLabel) resolvePlaceInput(event.target);
        window.setTimeout(() => {
          if (document.activeElement === activePlaceInput) return;
          if (document.activeElement?.closest?.("#placeSuggestionPanel")) return;
          hidePlaceSuggestions();
        }, 140);
      }
    });

    document.addEventListener("change", (event) => {
      if (event.target.id === "photoInput") {
        handlePhotoFiles(event.target.files);
        event.target.value = "";
      }
      if (event.target.id === "backupInput") {
        importBackup(event.target.files?.[0]);
        event.target.value = "";
      }
      if (event.target.matches('input[name="type"]') && event.target.closest('form[data-form="item"]')) {
        updateItemFormForType(event.target.value);
        $$("[data-transport-row]").forEach(updateTransportModeFields);
      }
      const transportRow = event.target.closest?.("[data-transport-row]");
      if (transportRow) {
        if (event.target.matches?.('[data-segment="costCurrency"]')) event.target.dataset.currencyTouched = "1";
        if (event.target.matches?.('[data-segment="mode"]')) updateTransportModeFields(transportRow);
        else updateTransportTimeSummary(transportRow);
      }
    });

    document.addEventListener("dragstart", (event) => {
      const row = event.target.closest?.(".plan-row[data-item-id]");
      if (!row) return;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", row.dataset.itemId);
      row.classList.add("dragging");
    });

    document.addEventListener("dragover", (event) => {
      const row = event.target.closest?.(".plan-row[data-item-id]");
      if (row) {
        event.preventDefault();
        row.classList.add("drag-over");
        return;
      }
      const zone = event.target.closest("#uploadZone");
      if (!zone) return;
      event.preventDefault();
      zone.classList.add("dragover");
    });
    document.addEventListener("dragleave", (event) => {
      const row = event.target.closest?.(".plan-row[data-item-id]");
      row?.classList.remove("drag-over");
      const zone = event.target.closest("#uploadZone");
      zone?.classList.remove("dragover");
    });
    document.addEventListener("drop", (event) => {
      const targetRow = event.target.closest?.(".plan-row[data-item-id]");
      if (targetRow) {
        event.preventDefault();
        const sourceId = event.dataTransfer?.getData("text/plain");
        const day = activeDay();
        if (day && sourceId && sourceId !== targetRow.dataset.itemId) {
          const fromIndex = day.items.findIndex((item) => item.id === sourceId);
          const toIndex = day.items.findIndex((item) => item.id === targetRow.dataset.itemId);
          if (fromIndex >= 0 && toIndex >= 0) {
            const [moved] = day.items.splice(fromIndex, 1);
            day.items.splice(toIndex, 0, moved);
            saveState();
            render();
            toast("行程顺序已调整");
          }
        }
        targetRow.classList.remove("drag-over");
        return;
      }
      const zone = event.target.closest("#uploadZone");
      if (!zone) return;
      event.preventDefault();
      zone.classList.remove("dragover");
      handlePhotoFiles(event.dataTransfer?.files);
    });
    document.addEventListener("dragend", (event) => {
      event.target.closest?.(".plan-row[data-item-id]")?.classList.remove("dragging");
      $$(".plan-row.drag-over").forEach((row) => row.classList.remove("drag-over"));
    });

    document.addEventListener("dblclick", handleDoubleClick);

    document.addEventListener("toggle", (event) => {
      if (event.target.id === "routeCanvasDetails" && event.target.open) {
        window.setTimeout(() => initTravelMap(activeProject()), 30);
      }
    }, true);

    document.addEventListener("focusout", (event) => {
      const element = event.target.closest?.("[data-inline-edit].inline-editing");
      if (!element) return;
      window.setTimeout(() => {
        if (document.activeElement !== element) finishInlineEdit(element);
      }, 0);
    });

    document.addEventListener("keydown", (event) => {
      const panel = $("#placeSuggestionPanel");
      if (panel && !panel.classList.contains("hidden") && activePlaceSuggestions.length) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          activePlaceIndex = (activePlaceIndex + 1) % activePlaceSuggestions.length;
          renderPlaceSuggestions();
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          activePlaceIndex = (activePlaceIndex - 1 + activePlaceSuggestions.length) % activePlaceSuggestions.length;
          renderPlaceSuggestions();
          return;
        }
        if (event.key === "Enter" && activePlaceIndex >= 0) {
          event.preventDefault();
          selectPlaceSuggestion(activePlaceSuggestions[activePlaceIndex].id);
          return;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          hidePlaceSuggestions();
          return;
        }
      }
      const editing = event.target.closest?.("[data-inline-edit].inline-editing");
      if (editing) {
        if (event.key === "Escape") {
          event.preventDefault();
          finishInlineEdit(editing, true);
          return;
        }
        if (event.key === "Enter" && (!editing.dataset.multiline || event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          finishInlineEdit(editing);
          return;
        }
      }
      if (event.key === "Escape") {
        closeModal();
        closeMobileMenu();
      }
    });

    window.addEventListener("beforeunload", () => {
      if (currentUser) flushRemoteState(true);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && currentUser) flushRemoteState(true);
    });
  }

  bindStaticEvents();
  bootApplication();
})();
