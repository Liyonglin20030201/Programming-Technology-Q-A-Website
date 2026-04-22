# 技术问答网站

一个基于 Next.js 和 NestJS 构建的技术问答平台，支持 Markdown 编辑、代码高亮、问题搜索等功能。

## 功能特性

- 📝 **问题发布与编辑**：支持 Markdown 格式编辑问题内容
- 💬 **回答系统**：用户可以回答问题，支持 Markdown 和代码高亮
- ✅ **采纳答案**：提问者可将某条回答标记为采纳答案，被采纳的回答置顶显示
- 🔍 **全文检索**：支持按关键词搜索问题标题和正文
- 👤 **用户系统**：注册、登录、个人主页（显示提问数量、回答数量、采纳总数）
- 🏷️ **标签系统**：问题可添加标签，支持按标签筛选问题
- 🎨 **代码高亮**：使用 highlight.js 实现代码语法高亮

## 技术栈

### 前端 (Next.js)
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- React Markdown
- Highlight.js
- Zustand (状态管理)
- React Hot Toast (消息提示)

### 后端 (NestJS)
- NestJS 10
- TypeORM
- PostgreSQL
- JWT 认证
- Passport.js
- bcrypt (密码加密)
- class-validator (数据验证)

## 项目结构

```
Programming-Technology-Q-A-Website/
├── server/                    # NestJS 后端
│   ├── src/
│   │   ├── auth/             # 认证模块
│   │   ├── users/            # 用户模块
│   │   ├── questions/        # 问题模块
│   │   ├── answers/          # 回答模块
│   │   ├── tags/             # 标签模块
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── client/                    # Next.js 前端
│   ├── src/
│   │   ├── app/              # 页面
│   │   ├── components/       # 组件
│   │   ├── providers/        # 上下文提供者
│   │   ├── services/         # API 服务
│   │   └── stores/           # 状态管理
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── .env.example
│
└── README.md
```

## 环境要求

- Node.js >= 18.0.0
- PostgreSQL >= 13.0
- npm 或 yarn 或 pnpm

## 安装步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd Programming-Technology-Q-A-Website
```

### 2. 配置数据库

确保 PostgreSQL 服务已启动，并创建数据库：

```sql
CREATE DATABASE qa_website;
```

### 3. 安装后端依赖

```bash
cd server
npm install
```

### 4. 配置后端环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=你的数据库密码
DATABASE_NAME=qa_website

JWT_SECRET=你的JWT密钥（建议使用长随机字符串）
JWT_EXPIRES_IN=7d

PORT=3001
```

### 5. 安装前端依赖

```bash
cd ../client
npm install
```

### 6. 配置前端环境变量

复制 `.env.example` 为 `.env.local`：

```bash
cp .env.example .env.local
```

默认配置如下（后端运行在 3001 端口）：

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 运行项目

### 开发模式

**1. 启动后端服务**

```bash
cd server
npm run start:dev
```

后端服务将在 `http://localhost:3001` 启动。

**2. 启动前端服务（新开终端）**

```bash
cd client
npm run dev
```

前端服务将在 `http://localhost:3000` 启动。

访问 `http://localhost:3000` 即可使用应用。

### 生产模式

**1. 构建后端**

```bash
cd server
npm run build
npm run start:prod
```

**2. 构建前端**

```bash
cd client
npm run build
npm run start
```

## API 文档

### 认证接口

- `POST /auth/register` - 用户注册
- `POST /auth/login` - 用户登录

### 用户接口

- `GET /users` - 获取用户列表
- `GET /users/:id` - 获取用户详情
- `GET /users/profile` - 获取当前登录用户信息（需认证）

### 问题接口

- `GET /questions` - 获取问题列表（支持分页、搜索、标签筛选）
- `GET /questions/:id` - 获取问题详情
- `POST /questions` - 创建问题（需认证）

查询参数：
- `page` - 页码（默认 1）
- `limit` - 每页数量（默认 10）
- `search` - 搜索关键词
- `tag` - 标签筛选

### 回答接口

- `GET /answers/question/:questionId` - 获取问题的所有回答
- `POST /answers` - 发布回答（需认证）
- `POST /answers/:id/accept` - 采纳答案（需认证，仅限提问者）

### 标签接口

- `GET /tags` - 获取所有标签（按问题数量排序）
- `GET /tags/:id` - 获取标签详情

## 主要页面

| 页面 | 路由 | 说明 |
|------|------|------|
| 首页 | `/` | 显示问题列表，支持搜索和标签筛选 |
| 登录 | `/login` | 用户登录页面 |
| 注册 | `/register` | 用户注册页面 |
| 问题详情 | `/questions/:id` | 问题详情及回答列表 |
| 发布问题 | `/questions/new` | 发布新问题 |
| 用户主页 | `/users/:id` | 用户个人信息和统计 |

## 数据库模型

### User (用户)
- `id` - 主键
- `username` - 用户名（唯一）
- `email` - 邮箱（唯一）
- `password` - 密码（加密存储）
- `avatar` - 头像（可选）
- `questionCount` - 提问数量
- `answerCount` - 回答数量
- `acceptedAnswerCount` - 获得采纳数
- `createdAt` - 创建时间
- `updatedAt` - 更新时间

### Question (问题)
- `id` - 主键
- `title` - 标题
- `content` - 内容（Markdown）
- `viewCount` - 浏览量
- `answerCount` - 回答数
- `userId` - 提问者 ID
- `createdAt` - 创建时间
- `updatedAt` - 更新时间

### Answer (回答)
- `id` - 主键
- `content` - 内容（Markdown）
- `isAccepted` - 是否被采纳
- `userId` - 回答者 ID
- `questionId` - 问题 ID
- `createdAt` - 创建时间
- `updatedAt` - 更新时间

### Tag (标签)
- `id` - 主键
- `name` - 标签名（唯一）
- `questionCount` - 问题数量
- `createdAt` - 创建时间

## 开发说明

### Markdown 支持

项目使用以下库处理 Markdown：
- `react-markdown-editor-lite` - Markdown 编辑器
- `react-markdown` + `remark-gfm` - Markdown 渲染
- `highlight.js` - 代码语法高亮

### 状态管理

前端使用 `zustand` 进行全局状态管理，主要管理用户认证状态。

### 数据验证

后端使用 `class-validator` 进行请求数据验证。

## 注意事项

1. **JWT_SECRET**：生产环境请使用强随机字符串作为 JWT 密钥
2. **数据库同步**：开发环境设置了 `synchronize: true`，生产环境建议关闭并使用迁移
3. **CORS**：后端默认允许 `http://localhost:3000` 跨域，生产环境请修改为实际域名
4. **密码安全**：密码使用 bcrypt 加密存储，默认盐值为 10

## 许可证

MIT License
