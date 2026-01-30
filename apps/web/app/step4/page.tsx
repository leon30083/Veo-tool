/**
 * 步骤 4：视频生成页面
 *
 * 创建视频生成任务并追踪进度
 */

'use client'

import { useState, useEffect } from 'react'
import { useWorkflowState, useWorkflowNavigation } from '@/lib/hooks/use-workflow'
import { backendApi } from '@/lib/api/backend'
import { WorkflowLayout } from '@/components/WorkflowLayout'
import { Button } from '@/components/ui'
import { VideoTaskCard } from '@/components/workflow'
import type { VideoTask } from '@veo/types'

export default function Step4Page() {
  const { storyboard, videoTaskIds, setVideoTaskIds } = useWorkflowState()
  const { goPrevious } = useWorkflowNavigation()
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tasks, setTasks] = useState<VideoTask[]>([])
  const [selectedShots, setSelectedShots] = useState<Set<number>>(new Set())

  // 视频生成设置
  const [model, setModel] = useState('sora-2-all')
  const [size, setSize] = useState('1920x1080')
  const [platform, setPlatform] = useState<'JUXIN' | 'ZHENZHEN'>('JUXIN')

  // 轮询任务状态
  useEffect(() => {
    const interval = setInterval(async () => {
      const processingTasks = tasks.filter((t) => t.status === 'processing' || t.status === 'pending')
      if (processingTasks.length === 0) return

      for (const task of processingTasks) {
        try {
          const status = await backendApi.getVideoTaskStatus(task.id, platform)
          setTasks((prev) =>
            prev.map((t) =>
              t.id === task.id
                ? {
                    ...t,
                    status: status.status,
                    progress: status.progress,
                    videoUrl: status.videoUrl,
                    error: status.error,
                  }
                : t
            )
          )
        } catch (err) {
          console.error(`获取任务 ${task.id} 状态失败:`, err)
        }
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [tasks, platform])

  const handleSelectAll = () => {
    if (selectedShots.size === storyboard.length) {
      setSelectedShots(new Set())
    } else {
      setSelectedShots(new Set(storyboard.map((_, i) => i)))
    }
  }

  const handleToggleShot = (index: number) => {
    const newSelected = new Set(selectedShots)
    if (newSelected.has(index)) {
      newSelected.delete(index)
    } else {
      newSelected.add(index)
    }
    setSelectedShots(newSelected)
  }

  const handleGenerateVideos = async () => {
    if (selectedShots.size === 0) {
      setError('请至少选择一个镜头来生成视频')
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      const newTaskIds = [...videoTaskIds]

      for (const index of selectedShots) {
        const shot = storyboard[index]
        const prompt = `${shot.scene_description}${shot.dialogue ? ` 对白："${shot.dialogue}"` : ''}${shot.camera_movement ? ` 运镜：${shot.camera_movement}` : ''}`

        const response = await backendApi.createVideoTask({
          prompt,
          model,
          size,
          seconds: shot.duration || 8,
          platform,
        })

        const newTask: VideoTask = {
          id: response.taskId,
          status: response.status,
          prompt,
          model,
          size,
          seconds: shot.duration || 8,
          createdAt: new Date().toISOString(),
        }

        setTasks((prev) => [...prev, newTask])
        newTaskIds.push(response.taskId)
      }

      setVideoTaskIds(newTaskIds)
      setSelectedShots(new Set())
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建视频任务失败')
    } finally {
      setIsGenerating(false)
    }
  }

  const completedCount = tasks.filter((t) => t.status === 'completed').length
  const failedCount = tasks.filter((t) => t.status === 'failed').length

  return (
    <WorkflowLayout currentPath="/step4">
      <div className="p-6">
        {/* 头部 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">步骤 4：视频生成</h1>
              <p className="text-gray-400 mt-1">从分镜生成视频并追踪进度</p>
            </div>
            <button
              onClick={goPrevious}
              className="px-3 py-1.5 text-sm border-2 border-[#00D4FF] text-[#00D4FF] hover:bg-[#00D4FF]/10 rounded-lg"
            >
              ← 上一步
            </button>
          </div>

          {/* 进度指示器 */}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`
                  h-2 flex-1 rounded-full transition-colors
                  ${step <= 4 ? 'bg-[#00D4FF]' : 'bg-gray-700'}
                `}
              />
            ))}
          </div>
        </div>

        {/* 主内容 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：设置和镜头选择 */}
          <div className="lg:col-span-1 space-y-4">
            {/* 生成设置 */}
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">生成设置</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    平台
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as 'JUXIN' | 'ZHENZHEN')}
                    className="w-full px-3 py-2 bg-[#121212] border-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF]"
                  >
                    <option value="JUXIN">JUXIN (sora-2-all)</option>
                    <option value="ZHENZHEN">ZHENZHEN (sora-2)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    模型
                  </label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121212] border-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF]"
                  >
                    <option value="sora-2-all">Sora 2 All</option>
                    <option value="sora-2">Sora 2</option>
                    <option value="sora-2-pro">Sora 2 Pro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    分辨率
                  </label>
                  <select
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="w-full px-3 py-2 bg-[#121212] border-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF]"
                  >
                    <option value="1920x1080">1920x1080 (横屏)</option>
                    <option value="1080x1920">1080x1920 (竖屏)</option>
                    <option value="1080x1080">1080x1080 (方形)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 镜头选择 */}
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">选择镜头 ({selectedShots.size}/{storyboard.length})</h3>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-sm text-[#00D4FF] hover:text-[#00bbee]"
                >
                  {selectedShots.size === storyboard.length ? '取消全选' : '全选'}
                </button>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                {storyboard.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">
                    <p className="text-sm">无可用镜头</p>
                    <p className="text-xs mt-1">请先完成步骤 2</p>
                  </div>
                ) : (
                  storyboard.map((shot, index) => (
                    <label
                      key={index}
                      className={`
                        flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors
                        ${selectedShots.has(index) ? 'bg-[#00D4FF]/20 border-[#00D4FF]' : 'bg-[#121212] border-gray-700 hover:bg-gray-800'}
                      `}
                    >
                      <input
                        type="checkbox"
                        checked={selectedShots.has(index)}
                        onChange={() => handleToggleShot(index)}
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
                  ))
                )}
              </div>

              <Button
                onClick={handleGenerateVideos}
                isLoading={isGenerating}
                disabled={selectedShots.size === 0 || storyboard.length === 0}
                fullWidth
                className="mt-4 bg-[#FF6B35] hover:bg-[#ff8535] text-white"
              >
                {isGenerating
                  ? `正在创建 ${selectedShots.size} 个任务...`
                  : `生成 ${selectedShots.size} 个视频`}
              </Button>

              {error && (
                <div className="mt-4 bg-red-500/10 border border-red-500 rounded-lg p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
            </div>

            {/* 统计 */}
            {tasks.length > 0 && (
              <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-4">
                <h3 className="text-lg font-semibold mb-4">任务统计</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">总任务数</span>
                    <span className="font-semibold text-white">{tasks.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">已完成</span>
                    <span className="font-semibold text-green-400">{completedCount}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">失败</span>
                    <span className="font-semibold text-red-400">{failedCount}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">进行中</span>
                    <span className="font-semibold text-[#00D4FF]">{tasks.length - completedCount - failedCount}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 右侧：视频任务 */}
          <div className="lg:col-span-2">
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl">
              <div className="px-6 py-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold">视频任务 ({tasks.length})</h3>
              </div>
              <div className="p-6">
                {tasks.length === 0 ? (
                  <div className="py-16 text-center text-gray-500">
                    <svg
                      className="w-20 h-20 mx-auto mb-4 text-gray-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-lg font-medium mb-2">暂无视频任务</p>
                    <p className="text-sm mb-4">选择镜头并生成视频以追踪任务</p>
                    {storyboard.length === 0 && (
                      <p className="text-sm text-orange-400">请先完成步骤 2</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2">
                    {tasks.map((task) => (
                      <VideoTaskCard
                        key={task.id}
                        task={task}
                        onRefresh={() => {
                          backendApi.getVideoTaskStatus(task.id, platform).then((r) => {
                            setTasks((prev) =>
                              prev.map((t) =>
                                t.id === task.id
                                  ? { ...t, status: r.status, progress: r.progress, videoUrl: r.videoUrl }
                                  : t
                              )
                            )
                          })
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </WorkflowLayout>
  )
}
