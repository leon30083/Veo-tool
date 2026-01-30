# Veo-tool

AI 辅助视频生成工具，基于聚鑫 VEO 工作流界面的复刻方案。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)](https://fastapi.tiangolo.com/)

## 项目概述

**Veo-tool** 是一个完整的 AI 辅助视频生成工作流，将小说/脚本自动转化为高质量视频。

### 核心功能

```
剧本录入 → 分镜生成 → 四宫格预览 → 视频生成
```

1. **剧本录入** - AI 自动提取场景节拍 (Beats)
2. **分镜生成** - 详细的镜头设计和描述
3. **四宫格预览** - 角色和场景可视化
4. **视频生成** - 一键生成高质量视频

## 技术栈

**前端**：
- Next.js 15 + React 19 + TypeScript
- Tailwind CSS
- SWR

**后端**：
- Python + FastAPI
- Pydantic + httpx

**架构**：
- Monorepo (pnpm workspace)
- Turbo (构建系统)

## 快速开始

### 环境要求

- Node.js 18+
- Python 3.10+
- pnpm 8+

### 安装

```bash
# 克隆仓库
git clone https://github.com/leon30083/Veo-tool.git
cd Veo-tool

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入 API Keys
```

### 启动开发服务器

**前端**（终端 1）：
```bash
cd apps/web
npm run dev
# 访问 http://localhost:3000
```

**后端**（终端 2）：
```bash
cd services/backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# 访问 http://localhost:8000/docs 查看 API 文档
```

## 文档

- [API 使用指南](docs/API_GUIDE.md)
- [工作流说明](docs/WORKFLOW.md)
- [部署指南](docs/DEPLOYMENT.md)
- [故障排除](docs/TROUBLESHOOTING.md)

## API 服务配置

| 服务 | 用途 | 获取地址 |
|------|------|---------|
| 聚鑫 (JUXIN) | Sora2/VEO 视频 | [聚鑫平台](https://api.jxincm.cn) |
| 贞贞 (ZHENZHEN) | Sora2 Pro 视频 | [贞贞平台](https://ai.t8star.cn) |
| 思包 (Thinking) | 剧本分析推理 | [火山引擎](https://ark.cn-beijing.volces.com) |
| Gemini | 图像生成 | [Google AI](https://ai.google.dev) |

## 项目结构

```
Veo-tool/
├── apps/web/           # Next.js 前端应用
├── packages/
│   ├── types/          # 共享 TypeScript 类型
│   └── api-client/     # API 客户端封装
├── services/backend/   # FastAPI 后端服务
├── docs/               # 项目文档
├── .claude/            # Claude Code 配置
├── memory-bank/        # 知识库
└── .env.example        # 环境变量模板
```

## 开发进度

**当前版本**: v0.1.0-alpha

- [x] 基础框架搭建
- [x] 前端应用初始化
- [x] 后端服务初始化
- [x] API 客户端封装
- [ ] 剧本录入页面
- [ ] 分镜生成页面
- [ ] 四宫格预览页面
- [ ] 视频生成页面

详见 [memory-bank/progress.md](memory-bank/progress.md)

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

[MIT](LICENSE)

---

**作者**: [leon30083](https://github.com/leon30083)
