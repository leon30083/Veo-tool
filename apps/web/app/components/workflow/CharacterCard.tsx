/**
 * CharacterCard 组件 - 显示单个角色
 */

import type { Character } from '@veo/types'
import { Card, LoadingSpinner } from '../ui'

export interface CharacterCardProps {
  character: Character
  onEdit?: (character: Character) => void
  onDelete?: () => void
  isGeneratingImage?: boolean
  onGenerateImage?: (character: Character) => void
}

/**
 * 显示单个角色及可选图片
 */
export function CharacterCard({
  character,
  onEdit,
  onDelete,
  isGeneratingImage = false,
  onGenerateImage,
}: CharacterCardProps) {
  return (
    <Card
      className="hover:shadow-md transition-all duration-200"
      noPadding
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* 角色图片或占位符 */}
          <div className="flex-shrink-0 w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center overflow-hidden">
            {isGeneratingImage ? (
              <div className="flex flex-col items-center gap-2">
                <LoadingSpinner size="sm" color="blue" />
                <span className="text-xs text-blue-600">生成中...</span>
              </div>
            ) : character.imageUrl ? (
              <img
                src={character.imageUrl}
                alt={character.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1">
                <svg className="w-8 h-8 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                <span className="text-xs text-blue-600">暂无图片</span>
              </div>
            )}
          </div>

          {/* 角色信息 */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 mb-1">{character.name}</h4>
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">{character.description}</p>

            {/* 视觉标签 */}
            {character.visual_tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {character.visual_tags.slice(0, 3).map((tag: string, index: number) => (
                  <span
                    key={index}
                    className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                  >
                    {tag}
                  </span>
                ))}
                {character.visual_tags.length > 3 && (
                  <span className="text-xs text-gray-400">+{character.visual_tags.length - 3}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
        <div className="flex gap-2">
          {onEdit && (
            <button
              onClick={() => onEdit(character)}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50 transition-colors"
            >
              编辑
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="text-sm text-red-600 hover:text-red-800 font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
            >
              删除
            </button>
          )}
        </div>

        {onGenerateImage && !character.imageUrl && (
          <button
            onClick={() => onGenerateImage(character)}
            disabled={isGeneratingImage}
            className="text-sm bg-blue-600 text-white hover:bg-blue-700 font-medium px-3 py-1 rounded transition-colors disabled:opacity-50"
          >
            生成图片
          </button>
        )}
      </div>
    </Card>
  )
}
