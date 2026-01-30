/**
 * 统一的工作流布局组件
 * 包含顶部导航栏和左侧边栏
 */

import { ReactNode } from 'react'

interface WorkflowLayoutProps {
  children: ReactNode
  currentPath: string
}

export function WorkflowLayout({ children, currentPath }: WorkflowLayoutProps) {
  const navItems = [
    { path: '/', label: '首页', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { path: '/step4', label: '视频生成', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
    { path: '/step3', label: '角色', icon: 'M17 20h5v-2a3 3 0 00-5.355-1.857M17 20H7m10 0v-2c0-.656-.126-1.279-.356-1.807M7 16H6a2 2 0 00-2-2v-2a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 002 2h6a2 2 0 002-2V9a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z' },
    { path: '/step2', label: '分镜', icon: 'M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m0 0h4a1 1 0 011 1v3m0 0h4a1 1 0 01-1 1v-3a1 1 0 00-2 2H3a1 1 0 00-2 2v3a1 1 0 002 2z' },
    { path: '/veo', label: 'VEO工作流', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
    { path: '/settings', label: '设置', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 2.924-1.756 0 0 .452-.822.284-1.343-.56-1.26-1.26-2.611-1.26-4.234 0-3.021 2.141-4.406 5.826 5.826h2.028c0 1.717.866 2.715 2.34 2.715 1.195 0 2.414-.87 2.414-2.47 0-1.635-.75-2.936-1.233-2.936-2.754 0-1.108.806-2.066 1.749-2.827 1.029-1.749 1.749-1.749z' },
  ]

  const isActive = (path: string) => {
    if (currentPath === path) return true
    // Exact match for veo page
    if (path === '/veo' && currentPath === '/veo') return true
    return false
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#1e1e1e] border-b border-gray-800">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00D4FF]"></div>
              <span className="font-semibold">VEO 8秒视频工作流</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-gray-400 hover:text-white text-sm">配置</button>
            <button className="text-gray-400 hover:text-white">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000-4 2 2 0 000-4 2z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Left Sidebar */}
        <aside className="w-56 bg-[#1a1a1a] border-r border-gray-800 min-h-[calc(100vh-56px)] py-4 flex-shrink-0">
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  if (item.path !== currentPath) {
                    window.location.href = item.path
                  }
                }}
                className={`
                  w-full flex items-center gap-2 px-4 py-2 rounded text-left transition-colors
                  ${isActive(item.path)
                    ? 'bg-[#00D4FF] text-white hover:bg-[#00bbee]'
                    : item.path === '/veo'
                    ? 'bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF]/20'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }
                `}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d={item.icon} />
                </svg>
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
