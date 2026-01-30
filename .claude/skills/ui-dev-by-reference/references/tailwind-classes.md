# Tailwind CSS 常用类名速查

## 布局类

### 容器
```
container           // 响应式容器
w-full              // 宽度 100%
h-full              // 高度 100%
max-w-screen-xl     // 最大宽度
```

### Flexbox
```
flex                // 启用 flex
flex-col            // 垂直方向
justify-center      // 水平居中
items-center        // 垂直居中
justify-between     // 两端对齐
gap-4 gap-6 gap-8   // 间距 16/24/32px
```

### Grid
```
grid                // 启用 grid
grid-cols-1         // 1列
grid-cols-2         // 2列
grid-cols-4         // 4列
md:grid-cols-2      // 平板以上2列
lg:grid-cols-4      // 桌面以上4列
```

## 间距类

### Padding
```
p-4     // 16px 全方向
p-6     // 24px 全方向
p-8     // 32px 全方向
px-4    // 水平 16px
py-2    // 垂直 8px
```

### Margin
```
mb-4    // 下边距 16px
mb-6    // 下边距 24px
mb-8    // 下边距 32px
mt-2    // 上边距 8px
```

## 颜色类

### 背景色（深色主题）
```
bg-[#121212]         // 主深色背景
bg-[#1e1e1e]         // 卡片背景
bg-[#0a0a0a]         // 更深背景
bg-[#00D4FF]/10      // 10% 透明度强调色
```

### 文字色
```
text-white           // 白色文字
text-gray-400        // 灰色文字
text-[#00D4FF]       // 强调色文字
```

### 边框
```
border               // 默认边框
border-gray-700      // 灰色边框
border-[#00D4FF]     // 强调色边框
rounded-lg           // 8px 圆角
rounded-xl           // 12px 圆角
rounded-2xl          // 16px 圆角
```

## 交互类

### 悬停效果
```
hover:bg-[#00bbee]               // 悬停背景色
hover:text-white                  // 悬停文字色
hover:border-[#00D4FF]           // 悬停边框色
transition-all duration-200       // 平滑过渡
```

### 焦点效果
```
focus:outline-none                      // 移除默认轮廓
focus:ring-2 focus:ring-[#00D4FF]      // 自定义焦点环
```

### 状态
```
disabled:opacity-50                // 禁用半透明
disabled:cursor-not-allowed        // 禁用鼠标样式
```

## 排版类

### 字体大小
```
text-sm              // 14px
text-base            // 16px
text-lg              // 18px
text-xl              // 20px
text-2xl             // 24px
text-3xl             // 30px
```

### 字重
```
font-normal          // 400
font-medium          // 500
font-semibold        // 600
font-bold            // 700
```

## 其他常用类

```
hidden               // 隐藏
block               // 块级显示
flex                // flex 显示
inline-flex         // 行内 flex
relative            // 相对定位
absolute            // 绝对定位
sticky top-0        // 粘性定位
z-50                // 层级
overflow-hidden     // 隐藏溢出
truncate            // 截断文字
line-clamp-2        // 限制2行
```
