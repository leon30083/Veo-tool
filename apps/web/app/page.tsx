/**
 * Veo-tool 首页
 *
 * AI 辅助视频生成工具着陆页 - 参考 https://aigc.jxinai.com/
 */

'use client'

import { WorkflowLayout } from '@/components/WorkflowLayout'
import { useWorkflowStats } from '@/lib/hooks/use-workflow-stats'

export default function HomePage() {
  const stats = useWorkflowStats()

  const features = [
    {
      title: '剧本录入',
      description: '输入小说/剧本，AI 自动提取关键拍和场景',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      link: '/step1',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      title: '分镜生成',
      description: '剧本转分镜图，包含运镜和对白',
      icon: 'M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m0 0h4a1 1 0 011 1v3M7 4H3a1 1 0 00-1 1v3m18 0v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8m18 0a2 2 0 00-2-2h-2m-4 4h.01M7 16h.01M12 12h.01M17 16h.01M12 16h.01M7 12h.01',
      link: '/step2',
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      title: '角色管理',
      description: '创建和管理角色卡，用于视频生成',
      icon: 'M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z',
      link: '/step3',
      gradient: 'from-green-500 to-emerald-500',
    },
    {
      title: '视频生成',
      description: '使用 Sora2/VEO 生成视频并追踪进度',
      icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
      link: '/step4',
      gradient: 'from-orange-500 to-red-500',
    },
  ]

  const technologies = [
    {
      name: 'Thinking API',
      description: '配置 Sora/Gemini 接口',
      icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
      link: '/veo',
      color: 'text-purple-400',
    },
    {
      name: '角色管理',
      description: '创建和管理角色卡',
      icon: 'M17 20h5v-2a3 3 0 00-5.355-1.357M17 20H7m10 0v2c0 .656-.126 1.279-.356 1.807M7 16H6a2 2 0 00-2-2v-2a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 002 2m-6 0h6a2 2 0 002 2v2a2 2 0 00-2-2H6a2 2 0 01-2-2v-2a2 2 0 00-2 2h2a2 2 0 012 2v2a2 2 0 002 2z',
      link: '/step3',
      color: 'text-green-400',
    },
    {
      name: 'VEO工作流',
      description: '完整的工作流体验',
      icon: 'M4 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
      link: '/veo',
      color: 'text-[#00D4FF]',
    },
  ]

  return (
    <WorkflowLayout currentPath="/">
      <div className="p-8">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-[#00D4FF] to-[#00FFA3] bg-clip-text text-transparent">
            AutoVideo
          </h1>
          <p className="text-xl text-gray-400 mb-8">
            全自动智能视频工厂 - 从小说到视频的一站式解决方案
          </p>
        </div>

        {/* Status Overview */}
        <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6 mb-12">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-[#00D4FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v2m-6 6h12a2 2 0 002 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 00-2-2h2a2 2 0 012 2v2a2 2 0 01-2 2z" />
            </svg>
            状态概览
          </h2>
          <div className="grid grid-cols-4 gap-6 text-center">
            <div className="bg-[#121212] rounded-xl p-6 border border-gray-700">
              <p className="text-3xl font-bold text-white mb-1">{stats.characters}</p>
              <p className="text-sm text-gray-400">角色</p>
            </div>
            <div className="bg-[#121212] rounded-xl p-6 border border-gray-700">
              <p className="text-3xl font-bold text-[#00D4FF] mb-1">{stats.processing}</p>
              <p className="text-sm text-gray-400">进行中</p>
            </div>
            <div className="bg-[#121212] rounded-xl p-6 border border-gray-700">
              <p className="text-3xl font-bold text-yellow-400 mb-1">{stats.queued}</p>
              <p className="text-sm text-gray-400">排队中</p>
            </div>
            <div className="bg-[#121212] rounded-xl p-6 border border-gray-700">
              <p className="text-3xl font-bold text-green-400 mb-1">{stats.completed}</p>
              <p className="text-sm text-gray-400">已完成</p>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {features.map((feature) => (
            <a
              key={feature.title}
              href={feature.link}
              className="group block bg-[#1e1e1e] border border-gray-700 rounded-xl p-6 hover:border-[#00D4FF] transition-all hover:shadow-lg hover:shadow-[#00D4FF]/10"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.gradient} flex items-center justify-center`}>
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-400">步骤</span>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-400">{feature.description}</p>
            </a>
          ))}
        </div>

        {/* Technology Stack */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-[#00D4FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.084 2.924-3.021 0-.822-.251-1.746-.084-2.267-.56-1.26-1.26-2.611-1.26-4.234 0-3.021 2.141-4.406 5.826 5.826h2.028c0 1.717.866 2.715 2.34 2.715 1.195 0 2.414-.87 2.414-2.47 0-1.635-.75-2.936-1.233-2.936-2.754 0-1.108.806-2.066 1.749-2.827 1.029-1.749 1.749-1.749zM12.758 4.36a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 5.258a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
            技术栈
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {technologies.map((tech) => (
              <a
                key={tech.name}
                href={tech.link}
                className="group flex items-start gap-4 p-4 bg-[#1e1e1e] border border-gray-700 rounded-xl hover:border-[#00D4FF]/50 transition-all"
              >
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${tech.color.replace('text-', 'bg-').replace('400', '500')}/20 flex-shrink-0`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tech.icon} />
                  </svg>
                </div>
                <div>
                  <h4 className={`font-semibold mb-1 ${tech.color}`}>{tech.name}</h4>
                  <p className="text-sm text-gray-400">{tech.description}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Quick Start */}
        <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">快速开始</h2>
          <p className="text-gray-400 mb-6">选择一个功能开始您的视频创作之旅</p>
          <div className="flex items-center justify-center gap-4">
            <a
              href="/step1"
              className="px-6 py-3 bg-[#FF6B35] hover:bg-[#ff8535] text-white font-medium rounded-lg transition-colors"
            >
              开始创作
            </a>
            <a
              href="/veo"
              className="px-6 py-3 bg-[#00D4FF] hover:bg-[#00bbee] text-white font-medium rounded-lg transition-colors"
            >
              VEO 工作流
            </a>
          </div>
        </div>
      </div>
    </WorkflowLayout>
  )
}
