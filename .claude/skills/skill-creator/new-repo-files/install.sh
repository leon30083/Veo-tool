#!/bin/bash
set -e

REPO="https://github.com/leon30083/project-init"
DEST_DIR=".claude/skills"

echo "📦 安装 Claude Dev Skills..."
echo ""

# 检查是否已安装
if [ -d "$DEST_DIR" ]; then
    echo "⚠️  $DEST_DIR 已存在"
    read -p "是否覆盖? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ 安装取消"
        exit 1
    fi
    rm -rf "$DEST_DIR"
fi

# Clone 仓库
echo "📥 从 $REPO 克隆..."
git clone --depth 1 "$REPO" "$DEST_DIR"

# 验证安装
if [ -f "$DEST_DIR/project-init-boilerplate/SKILL.md" ] && \
   [ -f "$DEST_DIR/skill-creator/SKILL.md" ]; then
    echo ""
    echo "✅ Claude Dev Skills 安装成功!"
    echo ""
    echo "🚀 现在可以使用:"
    echo "   say \"帮我初始化项目\""
    echo "   say \"创建一个新 skill\""
    echo ""
else
    echo "❌ 安装验证失败"
    exit 1
fi
