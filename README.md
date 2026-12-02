# 维策 · 企业 IT 运维服务顾问

> 让每一次响应，都早于停摆。

维策帮助企业为办公终端、服务器和网络设备选择运维服务，也提供安全巡检选项。企业可以按设备数量、响应时效和预算比较服务方案。

## 业务流程

1. **浏览服务目录**。按设备类别筛选，查看服务范围、适用企业和每台设备的年度参考费用。
2. **咨询运维顾问**。登录后说明设备类型、数量、期望的响应时效和预算。在会话中查看推荐服务、方案报价和引用的服务条款。
3. **确认方案并申请**。确认顾问给出的方案后，从对应服务项进入申请页，填写企业名称、联系人和电话。设备数量、响应等级及报价随申请保存。

## 开发进度

React 前端、PostgreSQL 业务建表和演示数据、Milvus 部署配置已纳入仓库。Python 后端目前包含配置和日志模块，HTTP API 尚未实现。启动前端可以查看页面框架，服务目录数据、登录、顾问会话和申请提交需要后端 API 支持。

## 本地开发

准备 Docker Compose v2、Node.js 20 和 npm。开发 Python 后端时还需要 Python 3.14 和 uv。

### 1. 启动数据服务

从仓库根目录运行：

```bash
cd deploy
test -f milvus/user.yaml || cp milvus/user.example.yaml milvus/user.yaml
docker compose up -d postgres milvus attu
docker compose ps
```

Compose 会同时启动 Milvus 所依赖的 etcd 和 MinIO。默认开发地址如下：

| 服务 | 宿主机地址 |
| --- | --- |
| PostgreSQL | `127.0.0.1:5432`，数据库名 `it_operations` |
| Milvus | `127.0.0.1:19530` |
| Milvus 健康检查 | `http://127.0.0.1:9091/healthz` |
| Attu 管理界面 | `http://127.0.0.1:3000` |

如需配置 Milvus 的模型服务凭据，使用本地 `deploy/milvus/user.yaml`。该文件和各目录的 `.env` 均由 Git 忽略。

PostgreSQL 在首次初始化空数据卷时执行 `deploy/postgres/init/` 中的 SQL，创建 `it_operations` schema 并写入演示数据。已有数据卷继续使用其中的数据和数据库账号。

可以在本地 `deploy/.env` 中用 `POSTGRES_DB`、`POSTGRES_USER`、`POSTGRES_PASSWORD` 覆盖 PostgreSQL 配置。新环境默认使用 `it_operations` 数据库和同名用户。复用已有数据卷时，继续使用该数据库已初始化的账号。Compose 中的默认凭据仅供本地开发使用。

### 2. 启动前端

在另一个终端中，从仓库根目录运行：

```bash
cd frontend
npm ci
npm run dev
```

打开 Vite 输出的地址，默认是 `http://localhost:5173`。开发服务器将 `/api` 转发到 `http://127.0.0.1:8001`。需要调整转发目标时，可复制 `frontend/.env.example` 为 `frontend/.env` 后修改对应的主机和端口。生产构建命令为 `npm run build`。

### 3. 准备后端开发环境

从仓库根目录运行：

```bash
cd backend
uv sync --locked
```

后端配置读取 `backend/.env`。数据库配置项为 `DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER` 和 `DB_PASSWORD`。在宿主机开发时，默认 Compose 配置对应 `127.0.0.1:5432` 和数据库 `it_operations`，用户名和密码使用数据服务初始化时的值。应用和模型配置见 [后端说明](backend/README.md)。

## 目录结构

| 目录 | 内容 |
| --- | --- |
| `frontend/` | React、TypeScript、Ant Design 和 Vite 前端 |
| `backend/` | Python 依赖、配置模块和开发入口 |
| `deploy/` | 数据服务的 Docker Compose 配置与业务初始化 SQL |
| `deploy/postgres/init/` | 运维服务、报价、会话、方案、申请、合同和工单的数据结构与演示数据 |
