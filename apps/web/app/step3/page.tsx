/**
 * 步骤 3：四宫格预览页面
 *
 * 提取角色并生成场景预览图
 */

'use client'

import { useState } from 'react'
import { useWorkflowState, useWorkflowNavigation } from '@/lib/hooks/use-workflow'
import { backendApi } from '@/lib/api/backend'
import { WorkflowLayout } from '@/components/WorkflowLayout'
import { Button } from '@/components/ui'
import { CharacterCard } from '@/components/workflow'
import type { Character } from '@veo/types'

export default function Step3Page() {
  const { script, beats, characters, setCharacters, storyboard, language } = useWorkflowState()
  const { goNext, goPrevious } = useWorkflowNavigation()
  const [isExtracting, setIsExtracting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatingImageFor, setGeneratingImageFor] = useState<string | null>(null)

  const handleExtractCharacters = async () => {
    if (!script) {
      setError('没有可用的剧本。请先完成步骤 1。')
      return
    }

    setIsExtracting(true)
    setError(null)

    try {
      const response = await backendApi.extractCharacters({
        script,
        language,
      })

      if (response.characters) {
        setCharacters(response.characters)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '角色提取失败')
    } finally {
      setIsExtracting(false)
    }
  }

  const handleGenerateCharacterImage = async (character: Character) => {
    setGeneratingImageFor(character.id)
    setError(null)

    try {
      const result = await backendApi.generateCharacterImage(
        character.characterSheetPrompt,
        character.name
      )

      setCharacters(
        characters.map((c) =>
          c.id === character.id
            ? { ...c, imageUrl: result.url }
            : c
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : '角色图片生成失败')
    } finally {
      setGeneratingImageFor(null)
    }
  }

  const handleCharacterChange = (index: number, updatedCharacter: Character) => {
    setCharacters(characters.map((c, i) => (i === index ? updatedCharacter : c)))
  }

  const handleDeleteCharacter = (index: number) => {
    setCharacters(characters.filter((_, i) => i !== index))
  }

  // 选择关键场景用于预览（每隔 2 个镜头的第一个）
  const previewScenes = storyboard.filter((_, index) => index % 2 === 0).slice(0, 4)

  return (
    <WorkflowLayout currentPath="/step3">
      <div className="p-6">
        {/* 头部 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">步骤 3：四宫格预览</h1>
              <p className="text-gray-400 mt-1">提取角色并生成场景预览图</p>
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
                disabled={characters.length === 0}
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
                  ${step <= 3 ? 'bg-[#00D4FF]' : 'bg-gray-700'}
                `}
              />
            ))}
          </div>
        </div>

        {/* 主内容 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：角色提取 */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">角色</h3>
              <div className="space-y-4">
                <div className="bg-[#00D4FF]/10 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">已发现角色</p>
                      <p className="text-2xl font-bold text-[#00D4FF]">{characters.length}</p>
                    </div>
                    <svg
                      className="w-10 h-10 text-[#00D4FF]/30"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                    </svg>
                  </div>
                </div>

                <Button
                  onClick={handleExtractCharacters}
                  isLoading={isExtracting}
                  disabled={!script}
                  fullWidth
                  className={characters.length > 0 ? 'border-2 border-[#00D4FF] text-[#00D4FF] hover:bg-[#00D4FF]/10' : 'bg-[#FF6B35] hover:bg-[#ff8535] text-white'}
                >
                  {isExtracting ? '提取中...' : characters.length > 0 ? '重新提取角色' : '提取角色'}
                </Button>

                {error && (
                  <div className="bg-red-500/10 border border-red-500 rounded-lg p-3">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}
              </div>
            </div>

            {/* 角色列表 */}
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl">
              <div className="px-6 py-4 border-b border-gray-700">
                <h3 className="text-lg font-semibold">角色列表 ({characters.length})</h3>
              </div>
              <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto">
                {characters.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">
                    <p className="text-sm">尚未提取角色</p>
                    <p className="text-xs mt-1">点击"提取角色"从剧本中查找角色</p>
                  </div>
                ) : (
                  characters.map((character, index) => (
                    <CharacterCard
                      key={character.id}
                      character={character}
                      onEdit={(updated) => handleCharacterChange(index, updated)}
                      onDelete={() => handleDeleteCharacter(index)}
                      isGeneratingImage={generatingImageFor === character.id}
                      onGenerateImage={handleGenerateCharacterImage}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* 右侧：四宫格预览 */}
          <div className="lg:col-span-2">
            <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6 mb-4">
              <h3 className="text-lg font-semibold mb-4">场景预览（四宫格）</h3>
              {previewScenes.length === 0 ? (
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
                      d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                    />
                  </svg>
                  <p className="text-lg font-medium mb-2">暂无场景预览</p>
                  <p className="text-sm mb-4">完成步骤 2 以生成分镜</p>
                  {storyboard.length === 0 && (
                    <p className="text-sm text-orange-400">请先完成步骤 2</p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {previewScenes.map((scene, index) => (
                    <div
                      key={`${scene.beat_index}-${index}`}
                      className="bg-[#121212] rounded-xl overflow-hidden aspect-video flex items-center justify-center relative group border border-gray-700"
                    >
                      <div className="text-center p-4">
                        <svg
                          className="w-12 h-12 mx-auto mb-2 text-gray-600"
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
                        <p className="text-sm text-gray-500 line-clamp-2">{scene.scene_description}</p>
                      </div>

                      <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                        关键拍 {scene.beat_index}
                      </div>

                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button size="sm" className="bg-[#FF6B35] hover:bg-[#ff8535] text-white">生成预览</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 场景描述 */}
            {previewScenes.length > 0 && (
              <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">场景描述</h3>
                <div className="space-y-3">
                  {previewScenes.map((scene, index) => (
                    <div key={`${scene.beat_index}-${index}`} className="flex items-start gap-3 p-3 bg-[#121212] rounded-lg border border-gray-700">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#00D4FF]/20 text-[#00D4FF] flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-[#00D4FF] bg-[#00D4FF]/10 px-2 py-0.5 rounded">
                            {scene.shot_type}
                          </span>
                          <span className="text-xs text-gray-500">
                            关键拍 {scene.beat_index} · {scene.duration}秒
                          </span>
                        </div>
                        <p className="text-sm text-gray-300">{scene.scene_description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </WorkflowLayout>
  )
}
