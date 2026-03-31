<p align="center">
  <img src="public/logo.svg" width="80" height="80" alt="FluxBT Logo">
</p>

<h1 align="center">FluxBT</h1>

FluxBT 是一个基于 Next.js 16 构建的现代化 BitTorrent 传输管理 Web 应用。它提供了简洁、响应式的界面，用于监控和管理多个服务器上的种子传输。项目集成了用户认证、实时统计、传输管理和多服务器支持，原生适配 qBittorrent 和 Transmission。灵感来自 [TorrentRemote](https://github.com/smhjw/qbitremote)，如果你需要 Android 原生客户端，推荐去看看。

FluxBT is a modern BitTorrent transfer manager web application built with Next.js 16. It provides a clean, responsive interface for monitoring and managing torrent transfers across multiple servers. The application features user authentication, real-time statistics, transfer management, and multi-server support with native qBittorrent and Transmission integration. Inspired by [TorrentRemote](https://github.com/smhjw/qbitremote) — check it out if you prefer a native Android client.

[中文](#中文) | [English](#english)

---

<a name="中文"></a>

## 中文

### 功能特性

- **用户认证**：基于 NextAuth 的安全登录和注册系统，使用 bcrypt 密码哈希
- **仪表盘**：实时展示下载/上传速度、活动种子数量和服务器状态，提供图表和世界地图可视化
- **传输管理**：提供完整的种子列表、状态追踪、进度条、批量操作和单个种子控制（暂停、恢复、删除）
- **多服务器支持**：可以在同一个界面中连接和管理多个 BitTorrent 服务器
- **下载器集成**：原生适配 qBittorrent 和 Transmission，支持每日上传快照和 Peer/Tracker 分析
- **响应式设计**：对桌面端、平板端和移动端都做了适配
- **主题支持**：支持亮色、暗色和系统主题，并支持自定义背景图片
- **国际化**：内置中英文双语支持
- **实时更新体验**：通过动画和视觉反馈增强状态变化的可读性
- **Toast 通知**：基于 Radix UI 的非侵入式状态通知

### 快速部署

`docker-compose.yml`：

```yaml
services:
  app:
    image: mikuxice/fluxbt:latest
    ports:
      - "3000:3000"
    volumes:
      - ./db:/app/db
    restart: unless-stopped
```

打开浏览器访问 `http://localhost:3000` 即可使用。首次启动时容器会自动初始化数据库和密钥，无需任何额外配置。

> 更多部署选项（自行构建镜像、环境变量覆盖等）请参阅下方 [Docker 部署详情](#docker-部署详情)。

### 界面概览

- **侧边栏导航**：快速访问仪表盘、传输和服务器页面
- **统计卡片**：展示下载/上传速度、分享率和活动种子数
- **世界地图**：基于地理位置的 Peer 上传分布可视化
- **传输列表**：支持按状态、Tracker、标签和进度查看任务
- **移动优先设计**：提供可折叠侧边栏和响应式布局

### 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router) |
| 语言 | TypeScript |
| 样式 | Tailwind CSS 4 |
| UI 组件 | shadcn/ui, Radix UI |
| 认证 | NextAuth, bcryptjs |
| 状态管理 | React Context |
| 动画 | Framer Motion |
| 图表 | Custom SVG |
| 地图 | react-simple-maps |
| 图标 | Lucide React |
| 数据库 | SQLite via Prisma ORM |
| 校验 | Zod |
| 测试 | Vitest |
| 图片处理 | Sharp |
| 包管理器 | npm |

### 项目结构

```text
fluxbt/
├── src/
│   ├── app/                       # Next.js App Router 页面
│   │   ├── layout.tsx             # 根布局与 providers
│   │   ├── page.tsx               # 主应用页面
│   │   ├── globals.css            # 全局样式
│   │   ├── login/                 # 登录页面
│   │   ├── register/              # 注册页面
│   │   └── api/                   # API 路由
│   │       ├── auth/              #   NextAuth 和注册接口
│   │       ├── servers/           #   服务器 CRUD 与种子操作
│   │       ├── app/               #   应用状态接口
│   │       └── user/              #   用户设置（时区等）
│   ├── components/
│   │   ├── ui/                    # shadcn/ui 基础组件
│   │   ├── app/                   # 应用级包裹组件
│   │   ├── auth/                  # 认证相关组件
│   │   ├── layout/                # 布局组件（侧边栏、顶栏）
│   │   ├── dashboard/             # 仪表盘页面组件
│   │   ├── transfers/             # 传输管理组件
│   │   ├── servers/               # 服务器管理组件
│   │   ├── settings/              # 设置菜单组件
│   │   ├── theme/                 # 主题提供者
│   │   └── background/            # 背景图片组件
│   ├── contexts/                  # React 上下文（国际化、背景）
│   ├── data/                      # 静态数据（世界国家 GeoJSON）
│   ├── hooks/                     # 自定义 React Hooks
│   ├── lib/                       # 核心逻辑与工具函数
│   │   ├── auth/                  #   认证配置、会话、路由
│   │   ├── downloaders/           #   下载器适配接口及实现
│   │   ├── qbittorrent/           #   qBittorrent API 客户端与映射
│   │   ├── transmission/          #   Transmission RPC 客户端与映射
│   │   ├── servers/               #   服务器管理逻辑与 Schema
│   │   └── users/                 #   用户数据存取
│   ├── messages/                  # 国际化翻译文件（en、zh）
│   └── types/                     # TypeScript 类型声明文件
├── prisma/                        # Prisma 数据模型（SQLite）
├── public/                        # 静态资源
├── scripts/                       # 运行时和构建辅助脚本
└── docker-compose.yml             # Docker Compose 部署配置
```

### 本地开发

#### 环境要求

- Node.js 18+（含 npm）
- npm 10+

#### 安装步骤

1. **克隆仓库**
   ```bash
   git clone <repository-url>
   cd fluxbt
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **创建环境变量**
   ```bash
   cp .env.example .env
   ```
   然后编辑 `.env`，替换其中的占位密钥：
   - `NEXTAUTH_SECRET` — 用于签名会话的随机字符串
   - `SERVER_CREDENTIALS_SECRET` — 用于加密存储的服务器密码的随机字符串

4. **初始化数据库**
   ```bash
   npm run db:push
   ```

5. **启动开发服务器**
   ```bash
   npm run dev
   ```

6. **打开浏览器**
   访问 `http://localhost:3000`

### 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run lint` | 运行 ESLint 检查 |
| `npm run test` | 运行 Vitest 测试 |
| `npm run db:push` | 将 Prisma 模型同步到数据库 |
| `npm run db:generate` | 生成 Prisma Client |
| `npm run db:migrate` | 运行 Prisma 迁移 |
| `npm run db:reset` | 重置数据库 |
| `npm run docker:publish` | 构建并推送 Docker 镜像 |

<a name="docker-部署详情"></a>

### Docker 部署详情

#### 自行构建镜像

如果你需要自定义构建或推送到自己的镜像仓库：

```bash
docker login
docker build -t <your-dockerhub-username>/fluxbt:latest .
docker push <your-dockerhub-username>/fluxbt:latest
```

然后将 `docker-compose.yml` 中的 `image` 字段改为你自己的镜像名称，按快速部署中的方式启动即可。

#### 更新版本

```bash
docker compose pull
docker compose up -d
```

#### 首次启动行为

首次启动时，容器会自动：

- 在 `./db/custom.db` 下创建或复用 SQLite 数据库
- 在 `./db/nextauth-secret` 下生成并持久化 `NEXTAUTH_SECRET`
- 在启动应用前自动运行 `prisma db push`

#### 可选的环境变量覆盖

Docker 镜像默认无需额外环境变量即可启动。如果后续需要通过 HTTPS 或反向代理访问，可以在 Compose 服务中添加 `NEXTAUTH_URL` 来指定固定的外部 URL。

---

<a name="english"></a>

## English

### Features

- **User Authentication**: Secure login and registration system powered by NextAuth with bcrypt password hashing
- **Dashboard**: Real-time overview of download/upload speeds, active torrents, and server status with interactive charts and a world map visualization
- **Transfer Management**: Comprehensive torrent list with status tracking, progress bars, batch operations, and per-torrent controls (pause, resume, delete)
- **Multi-Server Support**: Connect and manage multiple BitTorrent servers from a single interface
- **Downloader Integration**: Native adapters for qBittorrent and Transmission with daily upload snapshots and peer/tracker analytics
- **Responsive Design**: Fully responsive layout optimized for desktop, tablet, and mobile devices
- **Theme Support**: Light, Dark, and System themes with a custom background image option
- **Internationalization**: Built-in support for English and Chinese
- **Real-time Updates**: Live progress tracking with animated visual feedback
- **Toast Notifications**: Non-intrusive status notifications via Radix UI Toast

### Quick Deploy

`docker-compose.yml`:

```yaml
services:
  app:
    image: mikuxice/fluxbt:latest
    ports:
      - "3000:3000"
    volumes:
      - ./db:/app/db
    restart: unless-stopped
```

Open `http://localhost:3000` in your browser. On first boot the container automatically initializes the database and secrets — no extra configuration needed.

> For more deployment options (building your own image, environment overrides, etc.), see [Docker Deployment Details](#docker-deployment-details) below.

### Screenshots

The application includes:

- **Sidebar Navigation**: Quick access to Dashboard, Transfers, and Servers
- **Statistics Cards**: Download/upload speeds, ratio, and active torrents
- **World Map**: Geographic visualization of peer upload distribution
- **Transfer List**: Sortable columns with status, tracker, tags, progress, and actions
- **Mobile-First Design**: Collapsible sidebar and responsive layouts

### Tech Stack

| Category | Technologies |
|----------|-------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui, Radix UI |
| Authentication | NextAuth, bcryptjs |
| State Management | React Context |
| Animations | Framer Motion |
| Charts | Custom SVG |
| Maps | react-simple-maps |
| Icons | Lucide React |
| Database | SQLite via Prisma ORM |
| Validation | Zod |
| Testing | Vitest |
| Image Processing | Sharp |
| Package Manager | npm |

### Project Structure

```text
fluxbt/
├── src/
│   ├── app/                       # Next.js App Router pages
│   │   ├── layout.tsx             # Root layout with providers
│   │   ├── page.tsx               # Main application page
│   │   ├── globals.css            # Global styles
│   │   ├── login/                 # Login page
│   │   ├── register/              # Registration page
│   │   └── api/                   # API routes
│   │       ├── auth/              #   NextAuth & registration endpoints
│   │       ├── servers/           #   Server CRUD & torrent operations
│   │       ├── app/               #   Application state endpoint
│   │       └── user/              #   User settings (timezone, etc.)
│   ├── components/
│   │   ├── ui/                    # shadcn/ui base components
│   │   ├── app/                   # App-level wrapper components
│   │   ├── auth/                  # Authentication components
│   │   ├── layout/                # Layout components (Sidebar, Topbar)
│   │   ├── dashboard/             # Dashboard page components
│   │   ├── transfers/             # Transfer management components
│   │   ├── servers/               # Server management components
│   │   ├── settings/              # Settings menu component
│   │   ├── theme/                 # Theme provider
│   │   └── background/            # Background image component
│   ├── contexts/                  # React contexts (i18n, background)
│   ├── data/                      # Static data (world countries GeoJSON)
│   ├── hooks/                     # Custom React hooks
│   ├── lib/                       # Core logic and utilities
│   │   ├── auth/                  #   Authentication config, session, routing
│   │   ├── downloaders/           #   Downloader adapter interface & implementations
│   │   ├── qbittorrent/           #   qBittorrent API client & mappers
│   │   ├── transmission/          #   Transmission RPC client & mappers
│   │   ├── servers/               #   Server management logic & schemas
│   │   └── users/                 #   User store
│   ├── messages/                  # i18n translation files (en, zh)
│   └── types/                     # TypeScript declaration files
├── prisma/                        # Prisma schema (SQLite)
├── public/                        # Static assets
├── scripts/                       # Runtime & build helper scripts
└── docker-compose.yml             # Docker Compose for deployment
```

### Local Development

#### Prerequisites

- Node.js 18+ with npm
- npm 10+

#### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fluxbt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and replace the placeholder secrets:
   - `NEXTAUTH_SECRET` — a random string for signing sessions
   - `SERVER_CREDENTIALS_SECRET` — a random string for encrypting stored server passwords

4. **Initialize the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest tests |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:reset` | Reset the database |
| `npm run docker:publish` | Build and push the Docker image |

<a name="docker-deployment-details"></a>

### Docker Deployment Details

#### Build your own image

If you want to customize the build or push to your own registry:

```bash
docker login
docker build -t <your-dockerhub-username>/fluxbt:latest .
docker push <your-dockerhub-username>/fluxbt:latest
```

Then update the `image` field in `docker-compose.yml` to your own image name and start the service as shown in Quick Deploy.

#### Update

```bash
docker compose pull
docker compose up -d
```

#### First boot behavior

On first boot the container will automatically:

- create or reuse the SQLite database under `./db/custom.db`
- generate and persist `NEXTAUTH_SECRET` under `./db/nextauth-secret`
- run `prisma db push` before starting the app

#### Optional environment overrides

The Docker image is designed to boot without extra environment variables. If you later place the app behind HTTPS or a reverse proxy, you can optionally add `NEXTAUTH_URL` to the compose service for a fixed external URL.

---

## License

This project is licensed under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
