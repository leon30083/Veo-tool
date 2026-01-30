---
name: ui-dev-by-reference
description: 此 skill 用于基于参考网页进行对比式 UI 开发。当用户要求"参考这个网站来设计页面"、"按照这个页面的风格来开发"或"对比这个网页来优化UI"时使用。提供完整的开发流程：获取参考网页设计信息、分析设计元素、转换为代码、验证实现效果。
---

# UI 对比开发 Skill

基于参考网页进行对比式 UI 开发的完整指南。

## 适用场景

当用户提出以下需求时触发此 skill：
- "参考这个网站来设计页面：[URL]"
- "按照这个页面的风格来开发"
- "对比这个网页来优化UI"
- "这个页面的设计很好，仿照它来做一个"

## 开发流程

### 第 1 步：获取参考网页设计信息

使用工具获取参考网页的设计信息：

**可用工具：**
1. `mcp__web-reader__webReader` - 获取网页内容（推荐用于静态页面）
2. `mcp__4_5v_mcp__analyze_image` - 分析网页截图（推荐用于动态页面）
3. `mcp__fetch__fetch` - 获取原始 HTML

**操作步骤：**
```
1. 使用 webReader 获取网页内容
   - url: 参考网页 URL
   - retain_images: true
   - with_links_summary: true

2. 如果 webReader 失败，使用 analyze_image
   - 先让用户提供截图，或使用浏览器工具获取
   - prompt: "详细描述页面的布局结构、颜色方案、组件样式和交互元素"

3. 提取关键设计信息
   - 布局结构（网格、侧边栏、标签页等）
   - 颜色方案（主色、辅色、背景色、文字色）
   - 组件样式（按钮、卡片、表单等）
   - 交互模式（悬停效果、动画等）
```

### 第 2 步：分析设计元素

从获取的信息中提取关键设计元素：

**设计分析清单：**

| 类别 | 分析要点 |
|------|----------|
| **布局** | 页面结构（侧边栏、顶部栏、内容区）、栅格系统、间距 |
| **颜色** | 主色调、强调色、背景色、文字颜色、边框颜色 |
| **排版** | 字体大小、行高、字重、文字层次 |
| **组件** | 按钮、卡片、表单、导航等元素的样式 |
| **图标** | 图标库选择、图标大小、颜色 |
| **交互** | 悬停效果、过渡动画、状态反馈 |

**设计系统提取：**
```
颜色变量示例：
--primary: #00D4FF (主色/强调色)
--bg-dark: #121212 (深色背景)
--bg-card: #1e1e1e (卡片背景)
--border: #gray-700 (边框)
--text-primary: #ffffff (主文字)
--text-secondary: #gray-400 (次要文字)

组件样式示例：
- 卡片：bg-[#1e1e1e] border border-gray-700 rounded-xl p-6
- 按钮：bg-[#00D4FF] hover:bg-[#00bbee] text-white rounded-lg
- 输入框：bg-[#121212] border-gray-700 focus:ring-[#00D4FF]
```

### 第 3 步：转换为代码

将设计转换为代码，保持与现有项目的设计系统一致性：

**代码转换模式：**

1. **确定技术栈**
   - 检查项目使用的框架（Next.js, React, Vue 等）
   - 检查样式方案（Tailwind CSS, CSS Modules, styled-components 等）
   - 检查组件库（自定义组件、shadcn/ui、Material-UI 等）

2. **复用现有组件**
   - 优先使用项目中已有的组件
   - 遵循项目的命名约定
   - 保持代码风格一致

3. **创建新组件**
   - 组件文件位置：`app/components/` 或 `components/`
   - 命名规范：PascalCase (如 `SettingsPage.tsx`, `UserProfile.tsx`)
   - Props 类型定义：导出接口供其他组件使用

4. **实现布局结构**
   ```tsx
   // 典型布局模式
   <WorkflowLayout currentPath="/page-path">
     <div className="p-6">
       {/* 页面头部 */}
       <div className="mb-6">
         <h1 className="text-3xl font-bold">页面标题</h1>
         <p className="text-gray-400">页面描述</p>
       </div>

       {/* 主内容区 */}
       <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
         {/* 内容 */}
       </div>
     </div>
   </WorkflowLayout>
   ```

### 第 4 步：验证实现效果

实现完成后进行验证：

**验证清单：**
- [ ] TypeScript 类型检查通过 (`npx tsc --noEmit`)
- [ ] 页面正常编译无错误
- [ ] 布局与参考页面一致
- [ ] 颜色方案与项目风格统一
- [ ] 响应式布局正常（移动端、平板、桌面）
- [ ] 交互效果正常（悬停、点击、状态变化）
- [ ] 无控制台错误或警告

## 常见设计模式

### 设置页面模式

```tsx
/**
 * 设置页面典型结构
 * - 标签页导航
 * - 多个配置区域
 * - 保存/重置按钮
 */

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'api' | 'prompt' | 'model'>('api')

  const tabs = [
    { id: 'api' as const, label: 'API 配置', icon: '...' },
    { id: 'prompt' as const, label: '预置提示词', icon: '...' },
    { id: 'model' as const, label: '模型配置', icon: '...' },
  ]

  return (
    <WorkflowLayout currentPath="/settings">
      <div className="p-8">
        {/* 头部 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">系统设置</h1>
          <p className="text-gray-400">配置说明</p>
        </div>

        {/* 标签页导航 */}
        <div className="flex items-center gap-2 mb-6 border-b border-gray-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 ${
                activeTab === tab.id
                  ? 'border-[#00D4FF] text-[#00D4FF]'
                  : 'border-transparent text-gray-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 标签页内容 */}
        <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl">
          {activeTab === 'api' && <ApiConfigSection />}
          {activeTab === 'prompt' && <PromptConfigSection />}
          {activeTab === 'model' && <ModelConfigSection />}
        </div>
      </div>
    </WorkflowLayout>
  )
}
```

### 表单输入模式

```tsx
{/* API Key 输入 */}
<div>
  <label className="block text-sm font-medium text-gray-300 mb-2">
    API Key 名称
    <span className="ml-2 text-xs text-gray-500">(说明)</span>
  </label>
  <input
    type="password"
    value={apiKey}
    onChange={(e) => setApiKey(e.target.value)}
    placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg
               focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white"
  />
  <p className="mt-2 text-xs text-gray-500">说明文字</p>
</div>
```

### 数据持久化模式

```tsx
// 从 localStorage 加载设置
useEffect(() => {
  const saved = localStorage.getItem('veo-settings')
  if (saved) {
    setSettings(JSON.parse(saved))
  }
}, [])

// 保存设置到 localStorage
const handleSave = () => {
  localStorage.setItem('veo-settings', JSON.stringify(settings))
  setSaveMessage('设置已保存')
}
```

## 设计系统参考

### 深色主题配色

```css
/* 背景色 */
--bg-darkest: #000000
--bg-darker: #0a0a0a
--bg-dark: #121212      /* 主背景 */
--bg-card: #1e1e1e      /* 卡片背景 */
--bg-input: #0d0d0d     /* 输入框背景 */

/* 文字色 */
--text-primary: #ffffff
--text-secondary: #a0a0a0
--text-tertiary: #6b6b6b

/* 强调色 */
--accent-cyan: #00D4FF
--accent-orange: #FF6B35
--accent-green: #00FFA3

/* 边框色 */
--border-default: #2a2a2a
--border-light: #3a3a3a
```

### Tailwind CSS 类名映射

```tsx
// 背景
bg-[#121212]           // 主背景
bg-[#1e1e1e]           // 卡片背景
bg-[#0a0a0a]           // 更深背景

// 边框
border border-gray-700  // 默认边框
border-[#00D4FF]        // 强调边框

// 文字
text-white              // 主文字
text-gray-400           // 次要文字
text-[#00D4FF]          // 强调文字

// 圆角
rounded-lg              // 8px
rounded-xl              // 12px
rounded-2xl             // 16px

// 间距
p-4                    // 16px
p-6                    // 24px
p-8                    // 32px
gap-4                   // 16px
gap-6                   // 24px
```

## 常见问题处理

### Q: 无法访问参考网页怎么办？

**A:** 使用以下替代方案：
1. 让用户提供网页截图
2. 使用 `mcp__4_5v_mcp__analyze_image` 分析截图
3. 基于分析结果进行开发

### Q: 参考网页的设计与项目现有风格不冲突？

**A:** 优先保持项目风格一致性：
1. 提取参考网页的布局结构
2. 使用项目的颜色方案
3. 使用项目的组件库
4. 只借鉴交互模式，不照搬样式

### Q: 如何确保响应式设计？

**A:** 使用 Tailwind 的响应式类：
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* 移动端 1 列，平板 2 列，桌面 4 列 */}
</div>
```

## 工具使用示例

### 使用 webReader 获取网页信息

```json
{
  "url": "https://example.com/settings",
  "retain_images": true,
  "with_links_summary": true
}
```

### 使用 analyze_image 分析截图

```json
{
  "imageSource": "https://example.com/screenshot.png",
  "prompt": "详细描述页面的布局结构、颜色风格、主要组件和交互元素。包括：1) 整体布局类型 2) 颜色方案 3) 主要组件样式 4) 按钮和表单样式 5) 导航结构"
}
```

## 开发检查清单

实现完成后，确认以下项目：

**结构检查：**
- [ ] 页面文件位于正确位置 (`app/page-name/page.tsx`)
- [ ] 组件文件位于正确位置 (`app/components/`)
- [ ] 导入路径使用正确的别名 (`@/components`, `@/lib`)

**类型检查：**
- [ ] 无 TypeScript 错误 (`npx tsc --noEmit`)
- [ ] Props 接口正确导出
- [ ] 类型定义完整

**功能检查：**
- [ ] 页面可正常访问
- [ ] 导航链接正确
- [ ] 表单提交正常
- [ ] 数据持久化正常

**样式检查：**
- [ ] 与项目设计系统一致
- [ ] 响应式布局正常
- [ ] 悬停和交互效果正常
- [ ] 无控制台错误

## 参考资源

- `references/tailwind-classes.md` - Tailwind CSS 常用类名速查
- `references/component-patterns.md` - 常见组件模式
- `assets/color-palettes.json` - 预设配色方案
