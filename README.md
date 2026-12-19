# My Travel Map

带账号登录的 Python 版，支持旅行计划、分日地图、现场定位、费用记录和图片导出。

## 部署

将本目录的内容放在后端仓库根目录，保留 `assets/` 和 `vendor/` 的完整结构。使用仓库中的 Dockerfile 启动服务。GitHub Pages 版请使用独立仓库。

容器默认监听 8080 端口，数据库默认位于 `/data/my_travel_map.db`。请将持久化存储挂载到 `/data` 或使用 `MTM_DB_PATH` 指向已有持久化目录中的数据库。更新现有服务前先核对数据库路径并备份，避免重新部署时丢失账号和行程。公网使用 HTTPS 并设置 `MTM_SECURE_COOKIE=1`。

## 本地运行

在项目根目录运行 `python3 server.py`，然后访问 http://127.0.0.1:4173/ 。首次启动会导入城市数据，请保持 `assets/cities500.zip` 和 `assets/city-index.json.gz` 的文件名及压缩格式。

本地默认数据库为 `data/my_travel_map.db`。请勿提交运行数据、个人备份、日志或环境密钥。
