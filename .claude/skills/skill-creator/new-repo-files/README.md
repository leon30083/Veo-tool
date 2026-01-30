# Project Init

> AI 辅助开发 Skills 套装 - 快速初始化生产级项目

## 简介

这是一个独立的 Skills 仓库，包含经过实战验证的 Claude Code Skills，帮助您快速建立 AI 辅助开发环境。

### 包含的 Skills

| Skill | 描述 | 用途 |
|-------|------|------|
| **project-init-boilerplate** | 项目初始化标准流程 | 快速建立完整的 AI 辅助开发体系 |
| **skill-creator** | Skill 创建工具 | 创建符合官方最佳实践的 Skills |

## 快速开始

### 方式一：Git Clone（推荐）

```bash
# 在您的项目根目录执行
git clone https://github.com/leon30083/project-init.git .claude/skills
```

### 方式二：安装脚本

```bash
curl -sSL https://raw.githubusercontent.com/leon30083/project-init/main/install.sh | bash
```

## 使用示例

### 初始化新项目

```bash
# 在空白新项目中
say "帮我初始化项目"
```

AI 将自动：
1. 分析项目结构
2. 配置 MCP 服务器
3. 生成项目文档
4. 初始化知识库
5. 配置开发规范

### 创建新 Skill

```bash
# 使用 skill-creator 创建新 Skill
say "创建一个新 skill"
```

## Skills 详细说明

### project-init-boilerplate

将任意空仓库转换为生产就绪的 AI 辅助开发环境：

- **10 个 MCP 服务器配置**（Memory, GitHub, Context7 等）
- **完整文档体系**（2000+ 行）
- **Memory MCP 知识库初始化**
- **开发规范配置**（.cursorrules, CLAUDE.md）

详见：[project-init-boilerplate/README.md](./project-init-boilerplate/README.md)

### skill-creator

交互式 Skill 创建指南，确保新 Skills 符合官方最佳实践：

- Privacy 和路径引用检查
- Versioning 规则
- Writing Style 要求
- Progressive Disclosure 原则

详见：[skill-creator/README.md](./skill-creator/README.md)

## 安装位置

Skills 应该安装在项目的 `.claude/skills/` 目录：

```
your-project/
└── .claude/
    └── skills/
        ├── project-init-boilerplate/
        │   └── SKILL.md
        └── skill-creator/
            └── SKILL.md
```

## 文档

- [安装指南](./INSTALLATION.md)
- [project-init-boilerplate 文档](./project-init-boilerplate/README.md)
- [skill-creator 文档](./skill-creator/README.md)

## 开发与发布

### 开发版本

最新的开发版本位于：[Penguin-Magic/.claude/skills/](https://github.com/leon30083/Penguin-Magic/tree/main/.claude/skills)

### 发布版本

稳定的发布版本（此仓库）：[project-init](https://github.com/leon30083/project-init)

## 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'feat: add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 许可证

MIT License - 详见 [LICENSE](./LICENSE)

## 致谢

基于 [Penguin-Magic](https://github.com/leon30083/Penguin-Magic) 项目的实战经验提炼而成。

---

**版本**: 1.0.0
**最后更新**: 2026-01-21
