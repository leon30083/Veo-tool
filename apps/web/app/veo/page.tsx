/**
 * VEO 工作流页面 - 单页应用布局
 *
 * 参考 https://aigc.jxinai.com/veo 的设计
 */

'use client'

import { useState, useEffect } from 'react'
import { backendApi } from '@/lib/api/backend'
import { Button, Textarea, Card } from '@/components/ui'
import { BeatCard, ShotCard, CharacterCard, VideoTaskCard } from '@/components/workflow'
import type { ScriptBeat, StoryboardScene, Character, VideoTask } from '@veo/types'

type WorkflowStep = 1 | 2 | 3 | 4

type StepConfig = {
  number: WorkflowStep
  title: string
  description: string
  status: 'pending' | 'active' | 'completed'
}

export default function VEOPage() {
  const [currentStep, setCurrentStep] = useState<WorkflowStep>(1)

  // Step 1: Script state
  const [script, setScript] = useState('')
  const [beats, setBeats] = useState<ScriptBeat[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // Step 2: Storyboard state
  const [storyboard, setStoryboard] = useState<StoryboardScene[]>([])
  const [isGeneratingStoryboard, setIsGeneratingStoryboard] = useState(false)

  // Step 3: Character state
  const [characters, setCharacters] = useState<Character[]>([])
  const [isExtractingChars, setIsExtractingChars] = useState(false)

  // Step 4: Video state
  const [videoTasks, setVideoTasks] = useState<VideoTask[]>([])
  const [selectedForVideo, setSelectedForVideo] = useState<Set<number>>(new Set())
  const [isGeneratingVideos, setIsGeneratingVideos] = useState(false)

  // Settings
  const [language, setLanguage] = useState<'zh' | 'en'>('zh')
  const [model, setModel] = useState('doubao-seed-1.8-251228-thinking')

  // Poll video task status
  useEffect(() => {
    const interval = setInterval(async () => {
      const processingTasks = videoTasks.filter((t) => t.status === 'processing' || t.status === 'pending')
      if (processingTasks.length === 0) return

      for (const task of processingTasks) {
        try {
          const result = await backendApi.getVideoTaskStatus(task.id, 'JUXIN')
          setVideoTasks(prev => prev.map(t =>
            t.id === task.id ? { ...t, status: result.status, progress: result.progress, videoUrl: result.videoUrl, error: result.error } : t
          ))
        } catch (err) {
          console.error(`Failed to refresh task ${task.id}:`, err)
        }
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [videoTasks])

  // Get step configuration
  const steps: StepConfig[] = [
    {
      number: 1,
      title: '剧本拆解',
      description: '小说 → 8秒Beat',
      status: currentStep === 1 ? 'active' : currentStep > 1 ? 'completed' : 'pending',
    },
    {
      number: 2,
      title: '分镜生成',
      description: 'Beat → 4分镜脚本',
      status: currentStep === 2 ? 'active' : currentStep > 2 ? 'completed' : currentStep < 2 ? 'pending' : 'completed',
    },
    {
      number: 3,
      title: '四宫格',
      description: '分镜 → 关键帧图',
      status: currentStep === 3 ? 'active' : currentStep > 3 ? 'completed' : currentStep < 3 ? 'pending' : 'completed',
    },
    {
      number: 4,
      title: '视频生成',
      description: '图片 → 8秒视频',
      status: currentStep === 4 ? 'active' : currentStep < 4 ? 'pending' : 'completed',
    },
  ]

  // Step 1: Analyze script
  const handleAnalyzeScript = async () => {
    if (!script.trim()) return

    setIsAnalyzing(true)
    try {
      const response = await backendApi.analyzeScript({ script, language })
      setBeats(response.result.beats)
      setCurrentStep(2)
    } catch (err) {
      console.error('Script analysis failed:', err)
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Step 2: Generate storyboard
  const handleGenerateStoryboard = async () => {
    if (beats.length === 0) {
      alert('请先完成步骤1：分析剧本')
      setCurrentStep(1)
      return
    }

    setIsGeneratingStoryboard(true)
    try {
      const response = await backendApi.generateStoryboard({
        script,
        beats: beats.map(b => ({ index: b.index, time_start: b.time_start, title: b.title, description: b.description, duration: b.duration })),
        language,
        shotsPerBeat: 2,
      })
      setStoryboard(response.scenes ?? [])
      setCurrentStep(3)
    } catch (err) {
      console.error('Storyboard generation failed:', err)
    } finally {
      setIsGeneratingStoryboard(false)
    }
  }

  // Step 3: Extract characters
  const handleExtractCharacters = async () => {
    if (!script) {
      alert('请先完成步骤1：分析剧本')
      setCurrentStep(1)
      return
    }

    setIsExtractingChars(true)
    try {
      const response = await backendApi.extractCharacters({ script, language })
      setCharacters(response.characters ?? [])
      setCurrentStep(4)
    } catch (err) {
      console.error('Character extraction failed:', err)
    } finally {
      setIsExtractingChars(false)
    }
  }

  // Step 4: Generate videos
  const handleGenerateVideos = async () => {
    if (storyboard.length === 0) {
      alert('请先完成步骤2：生成分镜')
      setCurrentStep(2)
      return
    }

    if (selectedForVideo.size === 0) {
      alert('请至少选择一个镜头来生成视频')
      return
    }

    setIsGeneratingVideos(true)
    try {
      const newTasks = [...videoTasks]

      for (const index of selectedForVideo) {
        const shot = storyboard[index]
        const prompt = `${shot.scene_description}${shot.dialogue ? ` 对白："${shot.dialogue}"` : ''}${shot.camera_movement ? ` 运镜：${shot.camera_movement}` : ''}`

        const response = await backendApi.createVideoTask({
          prompt,
          model: 'sora-2-all',
          size: '1920x1080',
          seconds: shot.duration || 8,
          platform: 'JUXIN',
        })

        newTasks.push({
          id: response.taskId,
          status: response.status,
          prompt,
          model: 'sora-2-all',
          size: '1920x1080',
          seconds: shot.duration || 8,
          createdAt: new Date().toISOString(),
        })
      }

      setVideoTasks(newTasks)
      setSelectedForVideo(new Set())
    } catch (err) {
      console.error('Video generation failed:', err)
    } finally {
      setIsGeneratingVideos(false)
    }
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
        <aside className="w-56 bg-[#1a1a1a] border-r border-gray-800 min-h-[calc(100vh-56px)] py-4">
          <nav className="space-y-1">
            <button
              onClick={() => window.location.href = '/'}
              className="w-full flex items-center gap-2 px-4 py-2 rounded hover:bg-gray-800 text-gray-400 hover:text-white text-left"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M3 12l2-2m0 0l7-7 7 7-7M5 10v10a1 1 0 001 1h3a1 1 0 001-1v-3a1 1 0 00-1-1H6a1 1 0 00-1 1v3a1 1 0 001 1h1a1 1 0 001-1v-3a1 1 0 00-1-1H2a1 1 0 00-1-1v3a1 1 0 001 1z" /></svg>
              首页
            </button>
            <button
              onClick={() => window.location.href = '/step4'}
              className="w-full flex items-center gap-2 px-4 py-2 rounded hover:bg-gray-800 text-gray-400 hover:text-white text-left"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              视频生成
            </button>
            <button
              onClick={() => window.location.href = '/step3'}
              className="w-full flex items-center gap-2 px-4 py-2 rounded hover:bg-gray-800 text-gray-400 hover:text-white text-left"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              角色
            </button>
            <button
              onClick={() => alert('组合图功能开发中...')}
              className="w-full flex items-center gap-2 px-4 py-2 rounded bg-gray-800 text-white text-left hover:bg-gray-700"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
              组合图
            </button>
            <button
              onClick={() => window.location.href = '/step2'}
              className="w-full flex items-center gap-2 px-4 py-2 rounded hover:bg-gray-800 text-gray-400 hover:text-white text-left"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m0 0h4a1 1 0 011 1v3m0 0h4a1 1 0 01-1 1v-3a1 1 0 00-2 2H3a1 1 0 00-2 2v3a1 1 0 002 2z" /></svg>
              分镜
            </button>
            <button
              onClick={() => window.location.href = '/veo'}
              className="w-full flex items-center gap-2 px-4 py-2 rounded bg-[#00D4FF] text-white text-left hover:bg-[#00bbee]"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M4 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
              VEO工作流
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* 4-Step Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between gap-2 mb-4">
              {steps.map((step) => (
                <button
                  key={step.number}
                  onClick={() => setCurrentStep(step.number)}
                  className={`
                    flex-1 py-4 px-2 rounded-xl border-2 transition-all
                    ${step.status === 'active'
                      ? 'border-[#00D4FF] bg-[#00D4FF]/10 text-white'
                      : step.status === 'completed'
                      ? 'border-green-500 text-green-500 hover:border-green-400'
                      : 'border-gray-700 text-gray-500 hover:border-gray-600'
                    }
                  `}
                >
                  <div className="flex items-center justify-center gap-3">
                    <div className={`
                      w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-lg
                      ${step.status === 'active'
                        ? 'bg-[#00D4FF] border-[#00D4FF]'
                        : step.status === 'completed'
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-700'
                      }
                    `}>
                      {step.number}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-base">{step.title}</div>
                      <div className="text-sm opacity-70">{step.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="grid grid-cols-12 gap-6">
            {/* Left Panel (8 cols) - Main Content */}
            <div className="col-span-8">
              {currentStep === 1 && (
                <>
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <span className="text-[#00D4FF]">📝</span>
                    小说/剧本输入
                  </h2>
                  <Textarea
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    placeholder="粘贴小说/剧本文本，系统将自动拆解为8秒单Beat结构..."
                    className="w-full min-h-[200px] bg-[#1e1e1e] border-gray-700 text-white placeholder-gray-500 mb-4"
                  />
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div>
                        <label className="text-sm text-gray-400 block mb-1">输出语言:</label>
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value as 'zh' | 'en')}
                          className="bg-[#1e1e1e] border-gray-700 text-white px-3 py-1 rounded"
                        >
                          <option value="zh">中文</option>
                          <option value="en">English</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm text-gray-400 block mb-1">文本模型:</label>
                        <select
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          className="bg-[#1e1e1e] border-gray-700 text-white px-3 py-1 rounded"
                        >
                          <option value="doubao-seed-1.8-251228-thinking">Doubao Thinking</option>
                          <option value="gpt-5.2-chat">GPT-5.2</option>
                          <option value="gemini-2.5-flash-thinking">Gemini 2.5 Thinking</option>
                        </select>
                      </div>
                    </div>
                    <Button
                      onClick={handleAnalyzeScript}
                      isLoading={isAnalyzing}
                      disabled={!script.trim()}
                      variant="primary"
                      className="bg-[#FF6B35] hover:bg-[#ff8535] text-white rounded-lg px-6 py-2"
                    >
                      ✂️ 开始拆解
                    </Button>
                  </div>
                  {beats.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <span>📋</span>
                        Beat 列表 ({beats.length})
                      </h3>
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                        {beats.map((beat, index) => (
                          <div key={beat.index} className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-4 hover:border-[#00D4FF] transition-colors">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#00D4FF] text-white font-bold">
                                  {index + 1}
                                </span>
                                <span className="text-white font-medium">{beat.title}</span>
                              </div>
                              <span className="text-gray-400 text-sm">{beat.time_start}</span>
                            </div>
                            <p className="text-gray-300 text-sm">{beat.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {currentStep === 2 && (
                <>
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <span>🎬</span>
                    分镜脚本生成
                  </h2>
                  {beats.length === 0 ? (
                    <div className="bg-yellow-500/10 border border-yellow-500 rounded-lg p-6 text-center">
                      请先完成步骤1：剧本拆解
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-end mb-4">
                        <Button
                          onClick={handleGenerateStoryboard}
                          isLoading={isGeneratingStoryboard}
                          variant="primary"
                          className="bg-[#FF6B35] hover:bg-[#ff8535] text-white rounded-lg px-6 py-2"
                        >
                          ⚡ 生成分镜
                        </Button>
                      </div>
                      {storyboard.length > 0 && (
                        <div className="space-y-3">
                          {storyboard.map((shot, index) => (
                            <div key={`${shot.beat_index}-${index}`} className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs bg-[#00D4FF] px-2 py-1 rounded text-white">
                                  #{index + 1}
                                </span>
                                <span className="text-xs text-gray-400">
                                  Beat {shot.beat_index} · {shot.duration}秒
                                </span>
                                <span className="text-xs font-medium text-[#00D4FF]">
                                  {shot.shot_type}
                                </span>
                              </div>
                              <p className="text-gray-300 text-sm">{shot.scene_description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </>
              )}

              {currentStep === 3 && (
                <>
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <span>🖼️</span>
                    四宫格：角色与场景
                  </h2>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold">角色提取</h3>
                        <Button
                          onClick={handleExtractCharacters}
                          isLoading={isExtractingChars}
                          disabled={!script}
                          variant="primary"
                          className="bg-[#FF6B35] hover:bg-[#ff8535] text-white rounded-lg px-4 py-2"
                        >
                          提取角色
                        </Button>
                      </div>
                      {characters.length > 0 && (
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                          {characters.map((char) => (
                            <div key={char.id} className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                                  <span className="text-white font-bold">{char.name[0]}</span>
                                </div>
                                <div className="flex-1">
                                  <div className="font-semibold text-white">{char.name}</div>
                                  <p className="text-sm text-gray-400 line-clamp-2">{char.description}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-4">场景预览</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {storyboard.slice(0, 4).map((scene, i) => (
                          <div key={i} className="bg-[#1e1e1e] border border-gray-700 rounded-lg aspect-video flex items-center justify-center">
                            <p className="text-sm text-gray-400 text-center px-4">{scene.scene_description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {currentStep === 4 && (
                <>
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <span>🎥</span>
                    视频生成
                  </h2>
                  <div className="grid grid-cols-3 gap-6">
                    {/* Left: Shot selection */}
                    <div className="col-span-1">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold">选择镜头</h3>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (selectedForVideo.size === storyboard.length) {
                              setSelectedForVideo(new Set())
                            } else {
                              setSelectedForVideo(new Set(storyboard.map((_, i) => i)))
                            }
                          }}
                          className="border-gray-600 text-gray-300"
                        >
                          {selectedForVideo.size === storyboard.length ? '取消全选' : '全选'}
                        </Button>
                      </div>
                      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                        {storyboard.map((shot, index) => (
                          <label
                            key={index}
                            className={`
                              flex items-start gap-2 p-3 rounded-lg border cursor-pointer
                              ${selectedForVideo.has(index) ? 'bg-[#00D4FF]/20 border-[#00D4FF]' : 'bg-[#1e1e1e] border-gray-700 hover:bg-gray-800'}
                            `}
                          >
                            <input
                              type="checkbox"
                              checked={selectedForVideo.has(index)}
                              onChange={() => {
                                const newSet = new Set(selectedForVideo)
                                if (newSet.has(index)) {
                                  newSet.delete(index)
                                } else {
                                  newSet.add(index)
                                }
                                setSelectedForVideo(newSet)
                              }}
                              className="mt-1"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-[#00D4FF] bg-[#00D4FF]/20 px-2 py-0.5 rounded">
                                  #{index + 1}
                                </span>
                                <span className="text-xs text-gray-400">
                                  {shot.duration}秒
                                </span>
                              </div>
                              <p className="text-sm text-gray-300 line-clamp-2">{shot.scene_description}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                      <Button
                        onClick={handleGenerateVideos}
                        isLoading={isGeneratingVideos}
                        disabled={selectedForVideo.size === 0}
                        variant="primary"
                        fullWidth
                        className="bg-[#FF6B35] hover:bg-[#ff8535] text-white rounded-lg py-2"
                      >
                        {isGeneratingVideos ? '生成中...' : `生成 ${selectedForVideo.size} 个视频`}
                      </Button>
                    </div>

                    {/* Right: Video tasks */}
                    <div className="col-span-2">
                      <h3 className="text-xl font-semibold mb-4">视频任务</h3>
                      {videoTasks.length === 0 ? (
                        <div className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-8 text-center text-gray-500">
                          生成的视频任务将显示在这里
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                          {videoTasks.map((task) => (
                            <div key={task.id} className="bg-[#1e1e1e] border border-gray-700 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className={`text-xs px-2 py-1 rounded ${
                                    task.status === 'completed' ? 'bg-green-500' : task.status === 'failed' ? 'bg-red-500' : 'bg-blue-500'
                                  } text-white`}>
                                    {task.status === 'completed' ? '✓' : task.status === 'failed' ? '✗' : '⟳'}
                                  </span>
                                  <span className="text-xs text-gray-400 font-mono">{task.id.slice(0, 8)}...</span>
                                </div>
                                {task.status === 'processing' && (
                                  <button
                                    onClick={() => {
                                      backendApi.getVideoTaskStatus(task.id, 'JUXIN').then(r => {
                                        setVideoTasks(prev => prev.map(t =>
                                          t.id === task.id ? { ...t, status: r.status, progress: r.progress } : t
                                        ))
                                      })
                                    }}
                                    className="text-xs text-[#00D4FF] hover:text-[#00bbee]"
                                  >
                                    刷新
                                  </button>
                                )}
                              </div>
                              <p className="text-sm text-gray-300 line-clamp-2 mb-2">{task.prompt}</p>
                              {task.progress !== undefined && (
                                <div className="w-full bg-gray-700 rounded-full h-1">
                                  <div
                                    className="bg-[#00D4FF] h-1 rounded-full transition-all"
                                    style={{ width: `${task.progress}%` }}
                                  />
                                </div>
                              )}
                              {task.videoUrl && (
                                <video src={task.videoUrl} controls className="w-full rounded mt-2" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right Panel (4 cols) - Preview */}
            <div className="col-span-4">
              <Card
                title="预览"
                actions={
                  <Button size="sm" variant="outline" className="border-gray-600 text-gray-300">
                    下载预览
                  </Button>
                }
                className="bg-[#1e1e1e] border-gray-700"
              >
                <div className="p-4">
                  {currentStep === 1 && (
                    <div className="text-center text-gray-500 py-8">
                      <p className="text-lg mb-2">📋</p>
                      <p>剧本分析后显示预览</p>
                    </div>
                  )}
                  {currentStep === 2 && storyboard.length > 0 && (
                    <div className="space-y-3">
                      {storyboard.slice(0, 3).map((shot, i) => (
                        <div key={i} className="bg-[#2a2a2a] border border-gray-700 rounded-lg p-3">
                          <div className="text-xs text-gray-400 mb-1">
                            Beat {shot.beat_index} · {shot.duration}秒
                          </div>
                          <p className="text-sm text-gray-300">{shot.scene_description}</p>
                          <div className="text-xs text-[#00D4FF] mt-1">
                            {shot.shot_type}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {currentStep === 3 && characters.length > 0 && (
                    <div className="space-y-3">
                      {characters.map((char) => (
                        <div key={char.id} className="bg-[#2a2a2a] border border-gray-700 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                              {char.name[0]}
                            </div>
                            <div className="font-semibold text-white">{char.name}</div>
                          </div>
                          <p className="text-sm text-gray-400">{char.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {currentStep === 4 && videoTasks.length > 0 && (
                    <div className="space-y-3">
                      {videoTasks.filter(t => t.status === 'completed').slice(0, 2).map((task) => (
                        <div key={task.id} className="relative">
                          <video src={task.videoUrl} controls className="w-full rounded-lg" />
                          <div className="absolute bottom-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                            ✓ 已完成
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
