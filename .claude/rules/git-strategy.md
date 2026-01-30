# Git 策略

本文档定义 Veo-tool 项目的 Git 工作流程和分支策略。

## 分支策略

### 主要分支

| 分支 | 用途 | 保护 |
|------|------|------|
| `main` | 生产环境代码 | ✓ 受保护 |
| `dev` | 开发环境代码 | - |

### 工作流程

```
main (生产)
  ↑
  │ 合并
  │
dev (开发)
  ↑
  │ 日常提交
  │
feature/* (功能分支) - 可选
```

## 提交规范

### 提交信息格式

遵循 Conventional Commits 规范：

```
<type>: <description>

[optional body]

[optional footer]
```

### Type 类型

| Type | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat: add settings page` |
| `fix` | 修复 bug | `fix: resolve navigation issue` |
| `docs` | 文档更新 | `docs: update README` |
| `style` | 代码格式 | `style: format code with prettier` |
| `refactor` | 重构 | `refactor: simplify component structure` |
| `perf` | 性能优化 | `perf: optimize rendering` |
| `test` | 测试 | `test: add unit tests` |
| `chore` | 杂项 | `chore: update dependencies` |

### 提交最佳实践

1. **原子提交** - 每个提交只做一件事
2. **清晰描述** - 描述要说明"为什么"而非"是什么"
3. **及时提交** - 完成一个功能点就提交
4. **避免大提交** - 大型改动拆分为多个小提交

### 示例

```bash
# 好的提交
git commit -m "feat: add settings page with API configuration

- Add three tabs: API, Prompts, Models
- Implement localStorage persistence
- Add form validation

This completes the settings functionality required for workflow configuration."

# 不好的提交
git commit -m "update files"
```

## .gitignore 策略

### 忽略的文件类型

```gitignore
# 依赖
node_modules/
venv/
__pycache__/

# 构建输出
dist/
build/
.next/

# 环境变量
.env
.env.local

# 个人设置
.claude/settings.local.json

# IDE
.vscode/
.idea/

# 缓存
.cache/
*.log
```

## 工作流程

### 日常开发流程

```bash
# 1. 确保在 dev 分支
git checkout dev

# 2. 拉取最新代码
git pull origin dev

# 3. 创建功能分支（可选）
git checkout -b feature/your-feature

# 4. 进行开发
# ... 编写代码 ...

# 5. 提交更改
git add .
git commit -m "feat: describe your changes"

# 6. 推送到远程
git push origin feature/your-feature

# 7. 创建 Pull Request（如果使用功能分支）
# 在 GitHub 上创建 PR: feature/your-feature → dev

# 8. 合并后删除功能分支
git checkout dev
git pull origin dev
git branch -d feature/your-feature
```

### 发布到生产

```bash
# 1. 确保 dev 分支最新
git checkout dev
git pull origin dev

# 2. 合并到 main
git checkout main
git merge dev

# 3. 推送到远程
git push origin main

# 4. 打标签（可选）
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
```

## 常见操作

### 查看状态
```bash
git status                  # 查看工作区状态
git log --oneline -10       # 查看最近 10 条提交
git branch -a               # 查看所有分支
```

### 撤销操作
```bash
git checkout -- file.txt    # 撤销工作区修改
git reset HEAD file.txt      # 撤销暂存区修改
git reset --soft HEAD~1      # 撤销最后一次提交（保留更改）
git reset --hard HEAD~1      # 撤销最后一次提交（丢弃更改）
```

### 分支操作
```bash
git branch branch-name       # 创建分支
git checkout -b branch-name  # 创建并切换分支
git branch -d branch-name    # 删除本地分支
git branch -D branch-name    # 强制删除本地分支
git push origin --delete branch-name  # 删除远程分支
```

## 当前项目状态

### 活跃分支
- `main` - 生产分支
- `dev` - 开发分支 (当前)

### 最近的提交
```
31ae240 feat: implement complete VEO workflow UI and automation
- 72 files changed
- 13,629 insertions
- 92 deletions
```

### 远程仓库
- URL: https://github.com/leon30083/Veo-tool.git
- dev 分支已推送

## 注意事项

1. **停止服务后再提交** - 确保没有文件被占用
2. **检查 .gitignore** - 避免提交敏感文件和依赖
3. **提交前检查** - 运行类型检查和测试
4. **编写清晰提交信息** - 使用 Conventional Commits 格式
5. **及时推送** - 避免过多本地提交未同步
