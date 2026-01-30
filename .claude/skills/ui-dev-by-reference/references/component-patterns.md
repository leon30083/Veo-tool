# 常见组件模式

## 页面容器

```tsx
<WorkflowLayout currentPath="/page-path">
  <div className="p-6">
    {/* 内容 */}
  </div>
</WorkflowLayout>
```

## 卡片组件

```tsx
<div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
  <h3 className="text-lg font-semibold mb-4">卡片标题</h3>
  <p className="text-gray-400">卡片内容</p>
</div>
```

## 标签页导航

```tsx
const [activeTab, setActiveTab] = useState<'tab1' | 'tab2'>('tab1')

<div className="flex items-center gap-2 mb-6 border-b border-gray-700">
  <button
    onClick={() => setActiveTab('tab1')}
    className={`px-4 py-3 border-b-2 ${
      activeTab === 'tab1' ? 'border-[#00D4FF] text-[#00D4FF]' : 'border-transparent text-gray-400'
    }`}
  >
    标签 1
  </button>
  <button
    onClick={() => setActiveTab('tab2')}
    className={`px-4 py-3 border-b-2 ${
      activeTab === 'tab2' ? 'border-[#00D4FF] text-[#00D4FF]' : 'border-transparent text-gray-400'
    }`}
  >
    标签 2
  </button>
</div>
```

## 表单输入

```tsx
{/* 文本输入 */}
<div>
  <label className="block text-sm font-medium text-gray-300 mb-2">标签</label>
  <input
    type="text"
    value={value}
    onChange={(e) => setValue(e.target.value)}
    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg
               focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white"
    placeholder="占位符"
  />
</div>

{/* 密码输入 */}
<input
  type="password"
  className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg"
/>

{/* 文本域 */}
<textarea
  rows={6}
  className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg
             focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white text-sm font-mono resize-y"
/>

{/* 选择框 */}
<select
  value={value}
  onChange={(e) => setValue(e.target.value)}
  className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg
             focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white"
>
  <option value="option1">选项 1</option>
  <option value="option2">选项 2</option>
</select>
```

## 按钮

```tsx
{/* 主要按钮 */}
<button className="px-6 py-3 bg-[#00D4FF] hover:bg-[#00bbee] text-white font-medium rounded-lg transition-colors">
  确定
</button>

{/* 次要按钮 */}
<button className="px-6 py-3 border-2 border-[#00D4FF] text-[#00D4FF] hover:bg-[#00D4FF]/10 rounded-lg transition-colors">
  取消
</button>

{/* 危险按钮 */}
<button className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
  删除
</button>
```

## 统计卡片网格

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  <div className="bg-[#121212] rounded-xl p-6 border border-gray-700">
    <p className="text-3xl font-bold text-white mb-1">123</p>
    <p className="text-sm text-gray-400">统计项</p>
  </div>
  {/* 更多统计卡片... */}
</div>
```

## 功能卡片网格

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {items.map((item) => (
    <a
      key={item.id}
      href={item.link}
      className="group block bg-[#1e1e1e] border border-gray-700 rounded-xl p-6
                hover:border-[#00D4FF] transition-all hover:shadow-lg hover:shadow-[#00D4FF]/10"
    >
      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500
                  flex items-center justify-center mb-4">
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
        </svg>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
      <p className="text-sm text-gray-400">{item.description}</p>
    </a>
  ))}
</div>
```

## 加载状态

```tsx
{/* 加载中 */}
<Button isLoading={isLoading}>
  {isLoading ? '处理中...' : '提交'}
</Button>

{/* 加载动画 */}
<div className="flex items-center justify-center py-12">
  <LoadingSpinner size="lg" color="blue" />
  <p className="ml-4 text-gray-400">加载中...</p>
</div>
```

## 错误提示

```tsx
{error && (
  <div className="bg-red-500/10 border border-red-500 rounded-lg p-4">
    <p className="text-sm text-red-400">{error}</p>
  </div>
)}
```

## 成功提示

```tsx
{saveMessage && (
  <span className={`text-sm ${saveMessage === '设置已保存' ? 'text-green-400' : 'text-red-400'}`}>
    {saveMessage}
  </span>
)}
```

## 进度指示器

```tsx
<div className="flex items-center gap-2">
  {[1, 2, 3, 4].map((step) => (
    <div
      key={step}
      className={`h-2 flex-1 rounded-full transition-colors ${
        step <= currentStep ? 'bg-[#00D4FF]' : 'bg-gray-700'
      }`}
    />
  ))}
</div>
```

## 分割布局

```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  {/* 左侧栏 */}
  <div className="lg:col-span-1 space-y-4">
    {/* 侧边栏内容 */}
  </div>

  {/* 主内容区 */}
  <div className="lg:col-span-2">
    {/* 主内容 */}
  </div>
</div>
```

## 图标按钮

```tsx
<button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
  </svg>
</button>
```

## 复选框列表

```tsx
<label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${
  isSelected ? 'bg-[#00D4FF]/20 border-[#00D4FF]' : 'bg-[#121212] border-gray-700'
}`}>
  <input
    type="checkbox"
    checked={isSelected}
    onChange={() => handleToggle(index)}
    className="mt-1"
  />
  <div className="flex-1">
    <p className="text-sm text-gray-300">选项内容</p>
  </div>
</label>
```
