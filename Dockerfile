FROM python:3.12-slim

WORKDIR /app
COPY . /app

ENV MTM_HOST=0.0.0.0 \
    MTM_PORT=8080 \
    MTM_DB_PATH=/data/my_travel_map.db \
    MTM_SECURE_COOKIE=0 \
    PYTHONUNBUFFERED=1

VOLUME ["/data"]
EXPOSE 8080

CMD ["python", "server.py"]
