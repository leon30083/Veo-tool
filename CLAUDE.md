# Veo-tool

AI 辅助视频生成工具，基于聚鑫 VEO 工作流界面的复刻方案。

## 项目概述

**Veo-tool** 是一个完整的 AI 辅助视频生成工作流，将小说/脚本自动转化为高质量视频。

## 核心工作流

```
剧本录入 → 分镜生成 → 四宫格预览 → 视频生成
```

### Step 1: 剧本录入
- 输入小说/脚本文本
- AI 自动提取 Beat 列表（时间、标题、描述、时长）
- 手动编辑和调整

### Step 2: 分镜生成
- 为每个 Beat 生成详细镜头
- 包含镜头类型、运动、对白、场景描述
- 支持手动调整

### Step 3: 四宫格预览
- 自动提取角色
- 生成角色参考图和场景预览
- 可视化确认风格

### Step 4: 视频生成
- 调用 Sora2/VEO API 生成视频
- 实时追踪任务状态
- 预览和下载

## 技术栈

**前端**：
- Next.js 15 + React 19 + TypeScript
- Tailwind CSS
- SWR (数据获取)

**后端**：
- Python + FastAPI
- Pydantic (数据验证)
- httpx (异步 HTTP)

**架构**：
- Monorepo (pnpm workspace)
- Turbo (构建系统)

## 开发命令

```bash
# 安装依赖
npm install

# 启动前端 (http://localhost:3000)
cd apps/web && npm run dev

# 启动后端 (http://localhost:8000)
cd services/backend && uvicorn app.main:app --reload --port 8000

# 类型检查
cd packages/types && npm run tsc
```

## API 服务

| 服务 | 用途 | Base URL |
|------|------|----------|
| 聚鑫 (JUXIN) | Sora2/VEO 视频 | https://api.jxincm.cn |
| 贞贞 (ZHENZHEN) | Sora2 Pro 视频 | https://ai.t8star.cn |
| 思包 (Thinking) | 剧本/角色/分镜分析 | https://ark.cn-beijing.volces.com/api |
| Gemini | 图像生成 | https://api.jxincm.cn |

## 已安装的 Skills

- **veo-workflow** - 项目专用工作流 Skill
- **sora2-workflow** - Sora2 视频生成
- **frontend-patterns** - React 最佳实践
- **backend-patterns** - FastAPI 最佳实践

## MCP 服务器

- **Memory** - 知识图谱存储
- **GitHub** - 仓库操作
- **Context7** - 官方文档查询
- **Fetch** - HTTP 请求

## 项目结构

```
Veo-tool/
├── apps/web/           # Next.js 前端
├── packages/
│   ├── types/          # 共享类型
│   └── api-client/     # API 客户端
├── services/backend/   # FastAPI 后端
├── docs/               # 项目文档
├── .claude/            # Claude Code 配置
│   ├── skills/         # Skills
│   ├── mcp_config.json # MCP 配置
│   └── rules/          # 项目规则
└── memory-bank/        # 知识库
```

## 文档

- [API 使用指南](docs/API_GUIDE.md)
- [工作流说明](docs/WORKFLOW.md)
- [部署指南](docs/DEPLOYMENT.md)
- [故障排除](docs/TROUBLESHOOTING.md)

## 环境配置

复制 `.env.example` 到 `.env` 并填入 API Keys：

```bash
cp .env.example .env
```

必需的 API Keys：
- `JUXIN_API_KEY` 或 `ZHENZHEN_API_KEY` (视频生成)
- `THINKING_API_KEY` (剧本分析)
- `GEMINI_API_KEY` (图像生成)

## 进度

**当前版本**: v0.1.0-alpha
**当前阶段**: 基础框架搭建完成

详见 [memory-bank/progress.md](memory-bank/progress.md)
