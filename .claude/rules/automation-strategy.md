# 自动化开发策略

本文档定义了 Veo-tool 项目中 AI 开发助手的自动化行为准则，确保在特定场景下自动调用相应的 skill。

## UI 开发自动化策略

### 触发条件

当用户提出以下类型的需求时，AI 应**自动调用 `ui-dev-by-reference` skill**：

#### 关键词匹配

| 用户话语 | 触发 | Skill |
|---------|------|-------|
| "参考这个网站来设计页面" | ✓ | ui-dev-by-reference |
| "按照这个页面的风格来开发" | ✓ | ui-dev-by-reference |
| "对比这个网页来优化UI" | ✓ | ui-dev-by-reference |
| "仿照这个页面做一个" | ✓ | ui-dev-by-reference |
| "这个页面的设计很好" | ✓ | ui-dev-by-reference |
| "参考 [URL] 的设计" | ✓ | ui-dev-by-reference |

#### 场景匹配

| 场景 | 触发 | 说明 |
|------|------|------|
| 新建页面且提供参考 URL | ✓ | 自动获取参考设计 |
| 优化现有 UI 且提供参考 | ✓ | 对比参考设计进行优化 |
| 创建组件且提到参考 | ✓ | 基于参考创建组件 |
| 用户提及网页设计 | ✓ | 启动 UI 开发流程 |

### 自动化执行流程

```
用户需求
  ↓
检测关键词/场景
  ↓
自动加载 ui-dev-by-reference skill
  ↓
执行 skill 中的开发流程：
  1. 获取参考网页设计信息 (webReader/analyze_image)
  2. 分析设计元素 (布局、颜色、组件)
  3. 转换为代码 (保持设计一致性)
  4. 验证实现效果 (类型检查、运行测试)
  ↓
输出结果
```

### 典型工作流程示例

**用户输入：** "请参考 https://aigc.jxinai.com/settings 创建一个设置页面"

**AI 自动执行：**
1. 检测到关键词"参考" + URL
2. 自动调用 `ui-dev-by-reference` skill
3. 按照 skill 流程执行：
   - 使用 `webReader` 获取参考页面信息
   - 分析页面结构（标签页导航、表单输入、保存按钮）
   - 创建 `/settings/page.tsx`
   - 实现标签页、表单、保存功能
   - 验证类型检查和编译

## 其他 Skill 自动化策略

### Skill 调用映射表

| 用户需求 | 自动调用 Skill | 优先级 |
|---------|---------------|--------|
| UI 开发（参考网页） | ui-dev-by-reference | P0 |
| Sora2 视频生成 | sora2-workflow | P0 |
| 生成 Sora2 提示词 | sora2-prompt-guide | P1 |
| React/Next.js 性能优化 | vercel-react-best-practices | P1 |
| UI 审查 | web-design-guidelines | P2 |
| GitHub 仓库转 Skill | github-to-skills | P3 |

### 优先级说明

- **P0**: 核心功能，立即触发
- **P1**: 重要功能，优先触发
- **P2**: 辅助功能，按需触发
- **P3**: 可选功能，手动触发

## 技能组合策略

某些复杂任务可能需要组合多个 skills：

### 示例：视频生成页面开发

```
用户需求：创建视频生成页面，参考 [URL]

执行顺序：
1. ui-dev-by-reference      (页面结构和样式)
2. sora2-workflow           (视频生成逻辑)
3. vercel-react-best-practices  (性能优化)
```

### 示例：完整工作流开发

```
用户需求：创建完整的 VEO 工作流页面

执行顺序：
1. ui-dev-by-reference      (页面布局和交互)
2. sora2-workflow           (视频生成集成)
3. sora2-prompt-guide       (提示词优化)
4. vercel-react-best-practices  (组件优化)
```

## 上下文保持策略

### Skill 间数据传递

某些 skills 可能需要共享数据：

| 数据 | 来源 Skill | 使用 Skill | 传递方式 |
|------|-----------|-----------|---------|
| 设计系统变量 | ui-dev-by-reference | 所有 UI 相关 | 项目约定 |
| 视频提示词 | sora2-prompt-guide | sora2-workflow | 组件 Props |
| 组件优化建议 | vercel-react-best-practices | ui-dev-by-reference | 代码审查 |

### 状态管理

使用 `useWorkflowState` hook 在 skills 间共享状态：

```tsx
// 所有页面都可以访问
const { currentStep, script, beats, storyboard, characters } = useWorkflowState()
```

## 质量保证

### 自动检查清单

每个 skill 执行完成后，自动执行：

```bash
# 1. TypeScript 类型检查
npx tsc --noEmit

# 2. 编译检查
npm run build

# 3. 代码格式检查（如配置）
npm run lint

# 4. 运行测试（如配置）
npm test
```

### 错误处理

如果 skill 执行失败：

1. 记录错误信息
2. 回滚已创建的文件
3. 向用户报告问题
4. 提供解决方案建议

## 更新策略

### Skill 版本管理

- 使用 skill-evolution-manager 定期更新 skills
- 根据用户反馈优化 skill 内容
- 记录 skill 使用统计和效果

### 文档同步

- 保持此策略文档与 skills 同步
- 当添加新 skill 时更新映射表
- 记录技能组合的最佳实践

## 触发示例

### 自动触发示例

```
用户: "参考 https://example.com/settings 做一个设置页面"

AI 自动执行:
1. ✅ 检测到关键词 "参考" + URL
2. ✅ 加载 ui-dev-by-reference skill
3. ✅ 使用 webReader 获取参考页面
4. ✅ 分析页面结构（标签页、表单、按钮）
5. ✅ 创建 /settings/page.tsx
6. ✅ 实现页面功能
7. ✅ 运行类型检查
8. ✅ 报告完成状态
```

### 手动触发示例

```
用户: "帮我优化这个组件的性能"

AI 响应:
检测到性能优化需求，加载 vercel-react-best-practices skill...
[执行 skill 内容]
```

## 配置文件

### .claude/settings.local.json

```json
{
  "autoSkills": {
    "ui-dev-by-reference": {
      "enabled": true,
      "priority": "P0",
      "triggers": ["参考", "仿照", "按照", "对比"]
    },
    "sora2-workflow": {
      "enabled": true,
      "priority": "P0",
      "triggers": ["生成视频", "创建视频", "Sora2"]
    }
  }
}
```

## 总结

本策略确保 AI 开发助手能够：

1. **自动识别**用户需求类型
2. **自动调用**相应的 skill
3. **自动执行**完整的开发流程
4. **自动验证**实现结果

通过这种方式，AI 能够提供更专业、更一致、更高质量的开发服务。
