# Veo-tool 技术栈

## 前端技术栈

### 核心框架
- **Next.js 15** - React 框架，App Router
- **React 19** - UI 库
- **TypeScript 5.6** - 类型系统

### 样式方案
- **Tailwind CSS** - 原子化 CSS
- **@tailwindcss/postcss** - PostCSS 集成

### 状态管理
- **SWR** - 数据获取和缓存
- **React Context** - 全局状态

### UI 组件
- 自定义组件库（基于 Tailwind）
- 未来考虑：shadcn/ui

### 工具库
- **clsx** - 条件类名
- **date-fns** - 日期处理

## 后端技术栈

### 核心框架
- **FastAPI 0.115** - Python Web 框架
- **Uvicorn** - ASGI 服务器
- **Pydantic 2.9** - 数据验证

### HTTP 客户端
- **httpx 0.27** - 异步 HTTP 客户端

### 配置管理
- **python-dotenv** - 环境变量
- **pydantic-settings** - 配置模型

## API 服务

### 视频生成
- **聚鑫 (JUXIN)** - Sora2/VEO API
- **贞贞 (ZHENZHEN)** - Sora2 Pro API

### 推理服务
- **思包 Thinking** - 火山引擎推理 API
  - 模型：doubao-seed-1.8-251228-thinking

### 图像生成
- **Gemini 2.0 Flash** - 图像生成
- **Grok Image** - 备用图像生成

## 开发工具

### 包管理
- **pnpm** - Monorepo 包管理
- **Turbo** - 构建系统

### 代码质量
- **ESLint** - JavaScript/TypeScript 代码检查
- **Prettier** - 代码格式化
- **Ruff** - Python 代码检查

### 版本控制
- **Git** - 版本控制
- **GitHub** - 代码托管

## Claude Code 集成

### Skills
- **veo-workflow** - 项目专用工作流 Skill
- **sora2-workflow** - Sora2 视频生成
- **frontend-patterns** - React 最佳实践
- **backend-patterns** - FastAPI 最佳实践

### MCP 服务器
- **Memory** - 知识图谱存储
- **GitHub** - 仓库操作
- **Context7** - 官方文档查询
- **Fetch** - HTTP 请求

## 部署

### 前端部署
- **Vercel** - Next.js 部署（推荐）
- 或自建 Node.js 服务器

### 后端部署
- **Docker** - 容器化部署
- **Railway/Render** - 托管服务
- 或自建服务器（Uvicorn + Nginx）

## 开发环境

### 要求
- Node.js 18+
- Python 3.10+
- pnpm 8+

### 推荐工具
- **VS Code** - 代码编辑器
- **Cursor** - AI 辅助编辑器
- **Postman** - API 测试
