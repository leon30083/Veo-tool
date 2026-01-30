/**
 * ShotCard 组件 - 显示单个分镜镜头
 */

import type { StoryboardScene } from '@veo/types'
import { Card } from '../ui'

export interface ShotCardProps {
  shot: StoryboardScene
  onEdit?: (shot: StoryboardScene) => void
  onDelete?: () => void
}

/**
 * 显示分镜中的单个镜头
 */
export function ShotCard({ shot, onEdit, onDelete }: ShotCardProps) {
  return (
    <Card
      className="hover:shadow-md transition-all duration-200"
      noPadding
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
              关键拍 {shot.beat_index}
            </span>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
              {shot.shot_type}
            </span>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {shot.duration}秒
            </span>
          </div>
        </div>

        <p className="text-gray-700 text-sm mb-3 leading-relaxed">
          {shot.scene_description}
        </p>

        {shot.dialogue && (
          <div className="bg-blue-50 rounded-lg p-3 mb-2">
            <p className="text-sm text-blue-800 italic">&ldquo;{shot.dialogue}&rdquo;</p>
          </div>
        )}

        {shot.camera_movement && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span>{shot.camera_movement}</span>
          </div>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
          {onEdit && (
            <button
              onClick={() => onEdit(shot)}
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
      )}
    </Card>
  )
}
