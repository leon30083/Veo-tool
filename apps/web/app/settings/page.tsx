/**
 * 设置页面
 *
 * 配置 API Keys 和预置提示词
 */

'use client'

import { useState, useEffect } from 'react'
import { WorkflowLayout } from '@/components/WorkflowLayout'
import { Button } from '@/components/ui'

interface ApiSettings {
  juxinApiKey: string
  zhenzhenApiKey: string
  thinkingApiKey: string
  geminiApiKey: string
}

interface PromptSettings {
  scriptAnalysisPrompt: string
  characterExtractionPrompt: string
  storyboardGenerationPrompt: string
  videoGenerationPrompt: string
}

interface ModelSettings {
  defaultVideoModel: string
  defaultImageModel: string
  defaultTextModel: string
}

export default function SettingsPage() {
  const [apiSettings, setApiSettings] = useState<ApiSettings>({
    juxinApiKey: '',
    zhenzhenApiKey: '',
    thinkingApiKey: '',
    geminiApiKey: '',
  })

  const [promptSettings, setPromptSettings] = useState<PromptSettings>({
    scriptAnalysisPrompt: `你是剧本分析专家。请从给定的剧本中提取所有关键拍（Beats）。
每个Beat需要包含：
- index: Beat序号（从1开始）
- time_start: 预计开始时间（如"0s"、"10s"）
- title: Beat的简要标题
- description: 详细描述发生了什么
- duration: 预计持续时间（秒）

请以JSON格式返回，结构如下：
{
  "beats": [...],
  "total_duration": 40,
  "beat_count": 5
}`,
    characterExtractionPrompt: `你是角色设计专家。请从剧本中提取所有角色。
每个角色需要包含：
- name: 角色名称
- description: 外貌描述
- visual_tags: 视觉风格标签（如"年轻人"、"戴眼镜"、"休闲装"）
- characterSheetPrompt: 用于生成角色参考图的详细提示词

请以JSON格式返回，结构如下：
{
  "characters": [...]
}`,
    storyboardGenerationPrompt: `你是分镜艺术家。请为每个Beat生成详细的镜头。
每个镜头需要包含：
- beat_index: 对应的Beat序号
- shot_type: 镜头类型（特写、中景、远景等）
- duration: 镜头持续时间（秒）
- dialogue: 对白（如果有）
- scene_description: 场景视觉描述
- camera_movement: 镜头运动指令（可选）

请以JSON格式返回，结构如下：
{
  "scenes": [...]
}`,
    videoGenerationPrompt: `请根据以下分镜描述生成高质量视频：
- 场景描述：{scene_description}
- 镜头类型：{shot_type}
- 运镜方式：{camera_movement}
- 对白：{dialogue}

请确保视频画面清晰、流畅，符合分镜要求。`,
  })

  const [modelSettings, setModelSettings] = useState<ModelSettings>({
    defaultVideoModel: 'sora-2-all',
    defaultImageModel: 'gemini-2.0-flash-exp',
    defaultTextModel: 'doubao-seed-1.8-251228-thinking',
  })

  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [activeTab, setActiveTab] = useState<'api' | 'prompt' | 'model'>('api')

  // 从 localStorage 加载设置
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedApi = localStorage.getItem('veo-api-settings')
        const savedPrompts = localStorage.getItem('veo-prompt-settings')
        const savedModels = localStorage.getItem('veo-model-settings')

        if (savedApi) setApiSettings(JSON.parse(savedApi))
        if (savedPrompts) setPromptSettings(JSON.parse(savedPrompts))
        if (savedModels) setModelSettings(JSON.parse(savedModels))
      } catch (error) {
        console.error('Failed to load settings:', error)
      }
    }

    loadSettings()
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    setSaveMessage('')

    try {
      // 保存到 localStorage
      localStorage.setItem('veo-api-settings', JSON.stringify(apiSettings))
      localStorage.setItem('veo-prompt-settings', JSON.stringify(promptSettings))
      localStorage.setItem('veo-model-settings', JSON.stringify(modelSettings))

      setSaveMessage('设置已保存')
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (error) {
      setSaveMessage('保存失败')
      console.error('Failed to save settings:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    if (confirm('确定要重置所有设置吗？')) {
      localStorage.removeItem('veo-api-settings')
      localStorage.removeItem('veo-prompt-settings')
      localStorage.removeItem('veo-model-settings')
      window.location.reload()
    }
  }

  const tabs = [
    { id: 'api' as const, label: 'API 配置', icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z' },
    { id: 'prompt' as const, label: '预置提示词', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { id: 'model' as const, label: '模型配置', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  ]

  return (
    <WorkflowLayout currentPath="/settings">
      <div className="p-8">
        {/* 头部 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">系统设置</h1>
          <p className="text-gray-400">配置 API 密钥和预置提示词</p>
        </div>

        {/* 标签页导航 */}
        <div className="flex items-center gap-2 mb-6 border-b border-gray-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-3 border-b-2 transition-colors
                ${activeTab === tab.id
                  ? 'border-[#00D4FF] text-[#00D4FF]'
                  : 'border-transparent text-gray-400 hover:text-white'
                }
              `}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </div>

        {/* 内容区域 */}
        <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl">
          {/* API 配置 */}
          {activeTab === 'api' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-[#00D4FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                API 配置
              </h2>

              <div className="space-y-6">
                {/* 聚鑫 API */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    聚鑫 API Key
                    <span className="ml-2 text-xs text-gray-500">(JUXIN - Sora2 视频)</span>
                  </label>
                  <input
                    type="password"
                    value={apiSettings.juxinApiKey}
                    onChange={(e) => setApiSettings({ ...apiSettings, juxinApiKey: e.target.value })}
                    placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white placeholder-gray-600"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于 Sora2 视频生成（sora-2-all 模型）</p>
                </div>

                {/* 贞贞 API */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    贞贞 API Key
                    <span className="ml-2 text-xs text-gray-500">(ZHENZHEN - Sora2 Pro)</span>
                  </label>
                  <input
                    type="password"
                    value={apiSettings.zhenzhenApiKey}
                    onChange={(e) => setApiSettings({ ...apiSettings, zhenzhenApiKey: e.target.value })}
                    placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white placeholder-gray-600"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于 Sora2 Pro 视频生成（sora-2 / sora-2-pro 模型）</p>
                </div>

                {/* 思包 API */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    思包 API Key
                    <span className="ml-2 text-xs text-gray-500">(Thinking - 剧本分析)</span>
                  </label>
                  <input
                    type="password"
                    value={apiSettings.thinkingApiKey}
                    onChange={(e) => setApiSettings({ ...apiSettings, thinkingApiKey: e.target.value })}
                    placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white placeholder-gray-600"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于剧本分析、角色提取、分镜生成</p>
                </div>

                {/* Gemini API */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Gemini API Key
                    <span className="ml-2 text-xs text-gray-500">(图像生成)</span>
                  </label>
                  <input
                    type="password"
                    value={apiSettings.geminiApiKey}
                    onChange={(e) => setApiSettings({ ...apiSettings, geminiApiKey: e.target.value })}
                    placeholder="AIzaxxxxxxxxxxxxxxxxxxxxxxxx"
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white placeholder-gray-600"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于角色图片和场景预览生成</p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-[#00D4FF]/10 border border-[#00D4FF]/30 rounded-lg">
                <p className="text-sm text-[#00D4FF]">
                  <strong>提示：</strong>API Keys 将安全存储在浏览器本地，不会上传到服务器。
                </p>
              </div>
            </div>
          )}

          {/* 预置提示词 */}
          {activeTab === 'prompt' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-[#00D4FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                预置提示词
              </h2>

              <div className="space-y-6">
                {/* 剧本分析提示词 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    剧本分析提示词
                  </label>
                  <textarea
                    value={promptSettings.scriptAnalysisPrompt}
                    onChange={(e) => setPromptSettings({ ...promptSettings, scriptAnalysisPrompt: e.target.value })}
                    rows={12}
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white text-sm font-mono resize-y"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于从剧本中提取关键拍（Beats）</p>
                </div>

                {/* 角色提取提示词 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    角色提取提示词
                  </label>
                  <textarea
                    value={promptSettings.characterExtractionPrompt}
                    onChange={(e) => setPromptSettings({ ...promptSettings, characterExtractionPrompt: e.target.value })}
                    rows={10}
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white text-sm font-mono resize-y"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于从剧本中提取角色信息</p>
                </div>

                {/* 分镜生成提示词 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    分镜生成提示词
                  </label>
                  <textarea
                    value={promptSettings.storyboardGenerationPrompt}
                    onChange={(e) => setPromptSettings({ ...promptSettings, storyboardGenerationPrompt: e.target.value })}
                    rows={10}
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white text-sm font-mono resize-y"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于为每个关键拍生成详细镜头</p>
                </div>

                {/* 视频生成提示词 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    视频生成提示词模板
                  </label>
                  <textarea
                    value={promptSettings.videoGenerationPrompt}
                    onChange={(e) => setPromptSettings({ ...promptSettings, videoGenerationPrompt: e.target.value })}
                    rows={6}
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white text-sm font-mono resize-y"
                  />
                  <p className="mt-2 text-xs text-gray-500">用于生成视频时的提示词模板，可用变量：{'{scene_description}'}, {'{shot_type}'}, {'{camera_movement}'}, {'{dialogue}'}</p>
                </div>
              </div>
            </div>
          )}

          {/* 模型配置 */}
          {activeTab === 'model' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-[#00D4FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                模型配置
              </h2>

              <div className="space-y-6">
                {/* 默认视频模型 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    默认视频生成模型
                  </label>
                  <select
                    value={modelSettings.defaultVideoModel}
                    onChange={(e) => setModelSettings({ ...modelSettings, defaultVideoModel: e.target.value })}
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white"
                  >
                    <option value="sora-2-all">Sora 2 All (聚鑫)</option>
                    <option value="sora-2">Sora 2 (贞贞)</option>
                    <option value="sora-2-pro">Sora 2 Pro (贞贞)</option>
                  </select>
                  <p className="mt-2 text-xs text-gray-500">选择默认的视频生成模型</p>
                </div>

                {/* 默认图像模型 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    默认图像生成模型
                  </label>
                  <select
                    value={modelSettings.defaultImageModel}
                    onChange={(e) => setModelSettings({ ...modelSettings, defaultImageModel: e.target.value })}
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white"
                  >
                    <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash Exp</option>
                    <option value="grok-1-image">Grok 1 Image</option>
                    <option value="dall-e-3">DALL-E 3</option>
                  </select>
                  <p className="mt-2 text-xs text-gray-500">选择默认的图像生成模型（角色图、场景预览）</p>
                </div>

                {/* 默认文本模型 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    默认文本分析模型
                  </label>
                  <select
                    value={modelSettings.defaultTextModel}
                    onChange={(e) => setModelSettings({ ...modelSettings, defaultTextModel: e.target.value })}
                    className="w-full px-4 py-3 bg-[#121212] border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] text-white"
                  >
                    <option value="doubao-seed-1.8-251228-thinking">豆包 Seed 1.8 Thinking</option>
                    <option value="gpt-4">GPT-4</option>
                    <option value="claude-3-opus">Claude 3 Opus</option>
                  </select>
                  <p className="mt-2 text-xs text-gray-500">选择默认的文本分析模型（剧本分析、角色提取、分镜生成）</p>
                </div>
              </div>

              {/* 默认视频分辨率 */}
              <div className="mt-6">
                <h3 className="text-lg font-medium text-gray-300 mb-4">默认视频分辨率</h3>
                <div className="grid grid-cols-3 gap-4">
                  {['1920x1080', '1080x1920', '1080x1080'].map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        // 可以添加默认分辨率设置
                      }}
                      className="p-4 bg-[#121212] border border-gray-700 rounded-lg hover:border-[#00D4FF] transition-colors"
                    >
                      <div className="text-center">
                        <div className="text-sm text-gray-400 mb-1">
                          {size === '1920x1080' ? '横屏' : size === '1080x1920' ? '竖屏' : '方形'}
                        </div>
                        <div className="text-lg font-semibold text-white">{size}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={handleReset}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            重置所有设置
          </button>

          <div className="flex items-center gap-4">
            {saveMessage && (
              <span className={`text-sm ${saveMessage === '设置已保存' ? 'text-green-400' : 'text-red-400'}`}>
                {saveMessage}
              </span>
            )}
            <Button
              onClick={handleSave}
              isLoading={isSaving}
              className="bg-[#00D4FF] hover:bg-[#00bbee] text-white px-8"
            >
              {isSaving ? '保存中...' : '保存设置'}
            </Button>
          </div>
        </div>
      </div>
    </WorkflowLayout>
  )
}
