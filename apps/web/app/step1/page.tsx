/**
 * 步骤 1：剧本录入页面
 *
 * 允许用户输入剧本文本并分析提取关键拍
 */

'use client'

import { useState } from 'react'
import { useWorkflowState, useWorkflowNavigation } from '@/lib/hooks/use-workflow'
import type { Language } from '@/lib/hooks/use-workflow'
import { backendApi } from '@/lib/api/backend'
import { WorkflowLayout } from '@/components/WorkflowLayout'
import { Button } from '@/components/ui'
import { BeatCard } from '@/components/workflow'
import type { ScriptBeat } from '@veo/types'

export default function Step1Page() {
  const { script, setScript, beats, setBeats, language, setLanguage } = useWorkflowState()
  const { goNext } = useWorkflowNavigation()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!script.trim()) {
      setError('请输入要分析的剧本')
      return
    }

    setIsAnalyzing(true)
    setError(null)

    try {
      const response = await backendApi.analyzeScript({
        script,
        language,
      })

      if (response.result?.beats) {
        setBeats(response.result.beats)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '剧本分析失败')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleNext = () => {
    if (beats.length > 0) {
      goNext()
    }
  }

  const handleBeatChange = (index: number, updatedBeat: ScriptBeat) => {
    setBeats(beats.map((beat, i) => (i === index ? updatedBeat : beat)))
  }

  const handleDeleteBeat = (index: number) => {
    setBeats(beats.filter((_, i) => i !== index))
  }

  const exampleScript = `老人站在瀑布前，水花四溅，如梦如幻。
老人（轻声自语）：'终于找到了...传说中的地方。'
镜头缓缓拉近，老人脸上露出欣慰的笑容。
特写：老人的眼睛，眼角有泪光闪烁。
老人伸手触摸瀑布，水流穿过手掌。
老人（继续）：'这就是力量觉醒的征兆。'
镜头拉远，展现整个壮丽的瀑布景观。`

  return (
    <WorkflowLayout currentPath="/step1">
      <div className="p-6">
        {/* 头部 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">步骤 1：剧本录入</h1>
              <p className="text-gray-400 mt-1">输入您的剧本并分析以提取关键拍</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">语言：</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-[#1e1e1e] border-gray-700 text-white px-3 py-1 rounded"
              >
                <option value="zh">中文</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
              </select>
            </div>
          </div>

          {/* 进度指示器 */}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`
                  h-2 flex-1 rounded-full transition-colors
                  ${step === 1 ? 'bg-[#00D4FF]' : step < 1 ? 'bg-[#00D4FF]/30' : 'bg-gray-700'}
                `}
              />
            ))}
          </div>
        </div>

        {/* 主内容 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：剧本输入 */}
          <div className="space-y-4">
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">剧本输入</h3>
              <textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="在此输入您的剧本..."
                rows={12}
                className="w-full px-3 py-2 bg-[#121212] border-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00D4FF] min-h-[300px] resize-y"
              />

              <div className="flex items-center justify-between mt-4">
                <button
                  type="button"
                  onClick={() => setScript(exampleScript)}
                  className="text-sm text-[#00D4FF] hover:text-[#00bbee]"
                >
                  加载示例
                </button>

                <Button
                  onClick={handleAnalyze}
                  isLoading={isAnalyzing}
                  disabled={!script.trim()}
                  className="bg-[#FF6B35] hover:bg-[#ff8535] text-white"
                >
                  {isAnalyzing ? '分析中...' : '分析剧本'}
                </Button>
              </div>

              {error && (
                <div className="mt-4 bg-red-500/10 border border-red-500 rounded-lg p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
            </div>

            {/* 统计信息 */}
            {beats.length > 0 && (
              <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-[#00D4FF]">{beats.length}</p>
                    <p className="text-sm text-gray-400">关键拍</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#00D4FF]">
                      {beats.reduce((sum, beat) => sum + beat.duration, 0)}秒
                    </p>
                    <p className="text-sm text-gray-400">总时长</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#00D4FF]">
                      {(beats.reduce((sum, beat) => sum + beat.duration, 0) / 60).toFixed(1)}分
                    </p>
                    <p className="text-sm text-gray-400">预估视频</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 右侧：关键拍列表 */}
          <div>
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl">
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <h3 className="text-lg font-semibold">提取的关键拍 ({beats.length})</h3>
                {beats.length > 0 && (
                  <Button onClick={handleNext} size="sm" className="bg-[#00D4FF] hover:bg-[#00bbee] text-white">
                    下一步 →
                  </Button>
                )}
              </div>
              <div className="p-6">
                {beats.length === 0 ? (
                  <div className="py-12 text-center text-gray-500">
                    <svg
                      className="w-16 h-16 mx-auto mb-4 text-gray-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p className="text-lg font-medium mb-2">暂无关键拍</p>
                    <p className="text-sm">输入剧本并点击"分析剧本"来提取关键拍</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                    {beats.map((beat, index) => (
                      <BeatCard
                        key={beat.index}
                        beat={beat}
                        index={index + 1}
                        onEdit={(updatedBeat) => handleBeatChange(index, updatedBeat)}
                        onDelete={() => handleDeleteBeat(index)}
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
