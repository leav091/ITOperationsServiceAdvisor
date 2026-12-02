# 维策后端

当前目录提供 Python 依赖、配置和日志模块。`main.py` 是占位入口，HTTP API 仍在开发中。数据服务的启动方式见 [项目 README](../README.md)。

配置模块读取本目录下的 `.env`。按开发环境填写以下变量：

| 变量 | 用途 |
| --- | --- |
| `APP_NAME`、`APP_HOST`、`APP_PORT`、`APP_DEBUG` | 应用名称、监听地址、端口和调试设置 |
| `DB_HOST`、`DB_PORT`、`DB_NAME` | PostgreSQL 主机、端口和数据库名称 |
| `DB_USER`、`DB_PASSWORD` | PostgreSQL 凭据 |
| `DEEPSEEK_API_KEY`、`CHAT_MODEL` | 模型服务密钥和模型名称 |
| `LOGGING_LEVEL` | 日志级别，默认为 `INFO` |

将实际凭据保存在本地 `.env` 中，该文件受 Git 忽略规则保护。
