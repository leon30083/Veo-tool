/**
 * BeatCard 组件 - 显示单个剧本关键拍
 */

import type { ScriptBeat } from '@veo/types'
import { Card } from '../ui'

export interface BeatCardProps {
  beat: ScriptBeat
  index?: number
  onEdit?: (beat: ScriptBeat) => void
  onDelete?: () => void
  isDragging?: boolean
}

/**
 * 显示剧本分析中的单个关键拍
 */
export function BeatCard({ beat, index, onEdit, onDelete, isDragging }: BeatCardProps) {
  const displayIndex = index ?? beat.index

  return (
    <Card
      className={`
        transition-all duration-200
        ${isDragging ? 'opacity-50 scale-95' : 'hover:shadow-md'}
      `}
      noPadding
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold text-sm">
              {displayIndex}
            </span>
            <h4 className="font-semibold text-gray-900">{beat.title}</h4>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {beat.time_start}
            </span>
            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {beat.duration}秒
            </span>
          </div>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed">{beat.description}</p>
      </div>

      {(onEdit || onDelete) && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
          {onEdit && (
            <button
              onClick={() => onEdit(beat)}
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
