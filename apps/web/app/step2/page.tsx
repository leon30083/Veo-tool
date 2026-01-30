/**
 * 步骤 2：分镜生成页面
 *
 * 为每个关键拍生成详细镜头
 */

'use client'

import { useState } from 'react'
import { useWorkflowState, useWorkflowNavigation } from '@/lib/hooks/use-workflow'
import { backendApi } from '@/lib/api/backend'
import { WorkflowLayout } from '@/components/WorkflowLayout'
import { Button } from '@/components/ui'
import { ShotCard } from '@/components/workflow'
import type { StoryboardScene } from '@veo/types'

export default function Step2Page() {
  const { script, beats, storyboard, setStoryboard, language } = useWorkflowState()
  const { goNext, goPrevious } = useWorkflowNavigation()
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shotsPerBeat, setShotsPerBeat] = useState(2)

  const handleGenerate = async () => {
    if (beats.length === 0) {
      setError('没有可用的关键拍。请先完成步骤 1。')
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      const response = await backendApi.generateStoryboard({
        script,
        beats: beats.map((beat) => ({
          index: beat.index,
          time_start: beat.time_start,
          title: beat.title,
          description: beat.description,
          duration: beat.duration,
        })),
        language,
        shotsPerBeat,
      })

      if (response.scenes) {
        setStoryboard(response.scenes)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '分镜生成失败')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleShotChange = (index: number, updatedShot: StoryboardScene) => {
    setStoryboard(storyboard.map((shot, i) => (i === index ? updatedShot : shot)))
  }

  const handleDeleteShot = (index: number) => {
    setStoryboard(storyboard.filter((_, i) => i !== index))
  }

  // 按关键拍分组镜头以便更好地显示
  const shotsByBeat: Record<number, StoryboardScene[]> = {}
  storyboard.forEach((shot) => {
    if (!shotsByBeat[shot.beat_index]) {
      shotsByBeat[shot.beat_index] = []
    }
    shotsByBeat[shot.beat_index].push(shot)
  })

  return (
    <WorkflowLayout currentPath="/step2">
      <div className="p-6">
        {/* 头部 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">步骤 2：分镜生成</h1>
              <p className="text-gray-400 mt-1">为每个关键拍生成详细镜头</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={goPrevious}
                className="px-3 py-1.5 text-sm border-2 border-[#00D4FF] text-[#00D4FF] hover:bg-[#00D4FF]/10 rounded-lg"
              >
                ← 上一步
              </button>
              <button
                onClick={goNext}
                disabled={storyboard.length === 0}
                className="px-3 py-1.5 text-sm bg-[#00D4FF] hover:bg-[#00bbee] text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                下一步 →
              </button>
            </div>
          </div>

          {/* 进度指示器 */}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`
                  h-2 flex-1 rounded-full transition-colors
                  ${step <= 2 ? 'bg-[#00D4FF]' : 'bg-gray-700'}
                `}
              />
            ))}
          </div>
        </div>

        {/* 主内容 */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 左侧：控制面板 */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">生成设置</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    每拍镜头数
                  </label>
                  <select
                    value={shotsPerBeat}
                    onChange={(e) => setShotsPerBeat(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#121212] border-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF]"
                  >
                    <option value={1}>1 个镜头</option>
                    <option value={2}>2 个镜头</option>
                    <option value={3}>3 个镜头</option>
                    <option value={4}>4 个镜头</option>
                    <option value={5}>5 个镜头</option>
                  </select>
                </div>

                <div className="bg-[#121212] rounded-lg p-3">
                  <p className="text-sm text-gray-400 mb-1">剧本</p>
                  <p className="text-xs text-gray-500 line-clamp-3">{script || '无剧本'}</p>
                </div>

                <div className="bg-[#00D4FF]/10 rounded-lg p-3">
                  <p className="text-sm text-gray-400 mb-1">步骤 1 的关键拍</p>
                  <p className="text-2xl font-bold text-[#00D4FF]">{beats.length}</p>
                </div>

                <Button
                  onClick={handleGenerate}
                  isLoading={isGenerating}
                  disabled={beats.length === 0}
                  fullWidth
                  className="bg-[#FF6B35] hover:bg-[#ff8535] text-white"
                >
                  {isGenerating ? '生成中...' : '生成分镜'}
                </Button>
              </div>

              {error && (
                <div className="mt-4 bg-red-500/10 border border-red-500 rounded-lg p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
            </div>

            {/* 统计 */}
            {storyboard.length > 0 && (
              <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-4">
                <h3 className="text-lg font-semibold mb-4">统计信息</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">总镜头数</span>
                    <span className="font-semibold text-white">{storyboard.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">平均时长</span>
                    <span className="font-semibold text-white">
                      {(storyboard.reduce((sum, shot) => sum + shot.duration, 0) / storyboard.length).toFixed(1)}秒
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">总时长</span>
                    <span className="font-semibold text-white">
                      {storyboard.reduce((sum, shot) => sum + shot.duration, 0)}秒
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 右侧：分镜 */}
          <div className="lg:col-span-3">
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl">
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <h3 className="text-lg font-semibold">分镜 ({storyboard.length} 个镜头)</h3>
                {storyboard.length > 0 && (
                  <button
                    onClick={goNext}
                    className="px-3 py-1.5 text-sm bg-[#00D4FF] hover:bg-[#00bbee] text-white rounded-lg"
                  >
                    下一步 →
                  </button>
                )}
              </div>
              <div className="p-6">
                {storyboard.length === 0 ? (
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
                        d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m0 0h4a1 1 0 011 1v3M7 4H3a1 1 0 00-1 1v3m18 0v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8m18 0a2 2 0 00-2-2h-2m-4 4h.01M7 16h.01M12 12h.01M17 16h.01M12 16h.01M7 12h.01"
                      />
                    </svg>
                    <p className="text-lg font-medium mb-2">暂无分镜</p>
                    <p className="text-sm mb-4">为关键拍生成详细镜头</p>
                    {beats.length === 0 && (
                      <p className="text-sm text-orange-400">请先完成步骤 1</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6 max-h-[700px] overflow-y-auto pr-2">
                    {Object.entries(shotsByBeat).map(([beatIndex, shots]) => (
                      <div key={beatIndex} className="space-y-3">
                        <div className="flex items-center gap-2 sticky top-0 bg-[#1e1e1e] py-2 border-b border-gray-700">
                          <span className="bg-[#00D4FF]/20 text-[#00D4FF] px-3 py-1 rounded-full text-sm font-medium">
                            关键拍 {beatIndex}
                          </span>
                          <span className="text-sm text-gray-400">{shots.length} 个镜头</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {shots.map((shot, index) => (
                            <ShotCard
                              key={`${shot.beat_index}-${index}`}
                              shot={shot}
                              onEdit={(updatedShot) => {
                                const globalIndex = storyboard.indexOf(shot)
                                handleShotChange(globalIndex, updatedShot)
                              }}
                              onDelete={() => {
                                const globalIndex = storyboard.indexOf(shot)
                                handleDeleteShot(globalIndex)
                              }}
                            />
                          ))}
                        </div>
                      </div>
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
