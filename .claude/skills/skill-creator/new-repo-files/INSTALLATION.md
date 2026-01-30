# Claude Dev Skills 安装指南

> 快速安装 Claude Code Skills，建立 AI 辅助开发环境

## 目录

- [系统要求](#系统要求)
- [安装方式](#安装方式)
- [验证安装](#验证安装)
- [卸载](#卸载)
- [常见问题](#常见问题)

---

## 系统要求

### 必需

- **Git**: 用于克隆仓库
- **Claude Code**: 已安装 Claude Code CLI
- **Node.js + npm**: 部分 MCP 服务器需要（使用 npx）

### 可选

- **GitHub Personal Access Token**: 使用 GitHub MCP 时需要
- **Python 3.10+**: skill-creator 的脚本需要

---

## 安装方式

### 方式一：Git Clone（推荐）

#### 适用场景

- 新项目初始化
- 现有项目添加 Skills
- 需要最新版本

#### 步骤

```bash
# 1. 进入您的项目目录
cd /path/to/your/project

# 2. Clone Skills 仓库
git clone https://github.com/leon30083/project-init.git .claude/skills

# 3. 验证安装
ls .claude/skills/project-init-boilerplate/SKILL.md
ls .claude/skills/skill-creator/SKILL.md
```

#### 预期输出

```
.claude/
└── skills/
    ├── project-init-boilerplate/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    └── skill-creator/
        ├── SKILL.md
        ├── README.md
        └── scripts/
```

---

### 方式二：一键安装脚本

#### Linux/macOS

```bash
curl -sSL https://raw.githubusercontent.com/leon30083/project-init/main/install.sh | bash
```

#### Windows (Git Bash)

```bash
# 在 Git Bash 中执行
curl -sSL https://raw.githubusercontent.com/leon30083/project-init/main/install.sh | bash
```

#### 脚本功能

- 检查现有安装
- 提示覆盖确认
- 自动克隆仓库
- 验证安装完整性

---

### 方式三：手动下载

#### 步骤

1. 访问：https://github.com/leon30083/project-init
2. 点击 "Code" → "Download ZIP"
3. 解压到项目的 `.claude/skills/` 目录
4. 保持目录结构：

```
.claude/
└── skills/
    ├── project-init-boilerplate/
    └── skill-creator/
```

---

## 验证安装

### 检查文件

```bash
# 检查 SKILL.md 文件存在
test -f .claude/skills/project-init-boilerplate/SKILL.md && echo "✅ project-init-boilerplate"
test -f .claude/skills/skill-creator/SKILL.md && echo "✅ skill-creator"
```

### 测试触发

```bash
# 在 Claude Code 中测试
say "帮我初始化项目"

# 预期行为：AI 识别并触发 project-init-boilerplate Skill
```

---

## 配置环境变量

### 创建 .env 文件

```bash
# 复制示例文件（由 project-init-boilerplate 生成）
cp .env.example .env

# 编辑 .env，填入实际值
nano .env
```

### 必需的环境变量

```bash
# GitHub Token（使用 GitHub MCP 时必需）
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
```

### 可选的环境变量

```bash
# Gemini API（可选）
GEMINI_API_KEY=your_gemini_key_here

# Anthropic API（可选）
ANTHROPIC_API_KEY=your_anthropic_key_here
```

### 获取 GitHub Token

1. 访问：https://github.com/settings/tokens
2. 点击 "Generate new token (classic)"
3. 选择权限：
   - `repo` - 完整仓库访问权限
   - `issues` - Issue 管理
   - `pull_requests` - PR 管理
4. 生成并复制 Token

---

## 更新 Skills

### 检查更新

```bash
cd .claude/skills
git fetch origin
git log HEAD..origin/main --oneline
```

### 更新到最新版本

```bash
cd .claude/skills
git pull origin main
```

### 查看当前版本

```bash
cd .claude/skills
git log -1 --format="%h %s"
```

---

## 卸载

### 完全卸载

```bash
# 删除 Skills 目录
rm -rf .claude/skills

# 删除相关配置（可选）
rm -f .claude/mcp_config.json
rm -f .env
```

### 保留配置卸载

```bash
# 只删除 Skills，保留配置
rm -rf .claude/skills/project-init-boilerplate
rm -rf .claude/skills/skill-creator
```

---

## 常见问题

### Q1: 安装后 Skill 不触发？

**A**: 检查以下几点：

1. 确认 SKILL.md 文件存在
2. 检查文件路径是否正确
3. 重启 Claude Code
4. 尝试明确触发词：

```bash
say "帮我初始化项目"
```

### Q2: GitHub MCP 认证失败？

**A**: 确保：

1. `.env` 文件存在
2. `GITHUB_TOKEN` 已设置
3. Token 有正确权限（repo, issues, pull_requests）
4. Token 未过期

### Q3: MCP 服务器未找到？

**A**: 运行以下命令手动安装：

```bash
# Memory MCP
npx -y @modelcontextprotocol/server-memory

# GitHub MCP
npx -y @modelcontextprotocol/server-github

# Context7 MCP
npx -y @context7/mcp-server-context7
```

### Q4: Git clone 失败？

**A**: 检查网络连接，或使用镜像：

```bash
# 使用 GitHub 镜像（如可用）
git clone https://mirror.ghproxy.com/https://github.com/leon30083/project-init.git .claude/skills
```

### Q5: Windows 上权限问题？

**A**: 以管理员身份运行：

```powershell
# PowerShell（管理员）
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Q6: 如何只安装单个 Skill？

**A**: 单独克隆需要的 Skill：

```bash
# 只安装 project-init-boilerplate
git clone --depth 1 --single-branch --branch main https://github.com/leon30083/project-init.git temp-skills
mv temp-skills/project-init-boilerplate .claude/skills/
rm -rf temp-skills
```

---

## 下一步

安装完成后：

1. **初始化项目**：`say "帮我初始化项目"`
2. **阅读文档**：
   - [project-init-boilerilerplate README](./project-init-boilerplate/README.md)
   - [skill-creator README](./skill-creator/README.md)
3. **配置环境变量**：编辑 `.env` 文件
4. **开始使用**：享受 AI 辅助开发！

---

## 需要帮助？

- 提交 Issue：https://github.com/leon30083/project-init/issues
- 查看文档：https://github.com/leon30083/project-init

---

**最后更新**: 2026-01-21
