/**
 * VideoTaskCard 组件 - 显示视频生成任务
 */

import type { VideoTask } from '@veo/types'
import { Card, LoadingSpinner } from '../ui'

export interface VideoTaskCardProps {
  task: VideoTask
  onRefresh?: () => void
}

/**
 * 显示视频生成任务及状态
 */
export function VideoTaskCard({ task, onRefresh }: VideoTaskCardProps) {
  const statusConfig = {
    pending: {
      label: '等待中',
      color: 'bg-gray-100 text-gray-700',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    processing: {
      label: '处理中',
      color: 'bg-blue-100 text-blue-700',
      icon: <LoadingSpinner size="sm" color="blue" />,
    },
    completed: {
      label: '已完成',
      color: 'bg-green-100 text-green-700',
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
      ),
    },
    failed: {
      label: '失败',
      color: 'bg-red-100 text-red-700',
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
      ),
    },
  }

  const config = statusConfig[task.status as keyof typeof statusConfig] || statusConfig.pending

  return (
    <Card
      className={`
        transition-all duration-200
        ${task.status === 'completed' ? 'border-green-200' : ''}
        ${task.status === 'failed' ? 'border-red-200' : ''}
      `}
      noPadding
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded ${config.color}`}>
              {config.icon}
              {config.label}
            </span>
            <span className="text-xs text-gray-500 font-mono">{task.id.slice(0, 8)}...</span>
          </div>

          {task.status === 'processing' && onRefresh && (
            <button
              onClick={onRefresh}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50 transition-colors"
            >
              刷新
            </button>
          )}
        </div>

        <p className="text-sm text-gray-700 mb-3 line-clamp-2">{task.prompt}</p>

        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="bg-gray-100 px-2 py-1 rounded">{task.model}</span>
          <span className="bg-gray-100 px-2 py-1 rounded">{task.size}</span>
          <span className="bg-gray-100 px-2 py-1 rounded">{task.seconds}秒</span>
        </div>

        {task.status === 'processing' && task.progress !== undefined && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>进度</span>
              <span>{task.progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${task.progress}%` }}
              />
            </div>
          </div>
        )}

        {task.status === 'failed' && task.error && (
          <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-2">
            <p className="text-xs text-red-700">{task.error}</p>
          </div>
        )}

        {task.status === 'completed' && task.videoUrl && (
          <div className="mt-3">
            <video
              src={task.videoUrl}
              controls
              className="w-full rounded-lg"
              preload="metadata"
            />
            <a
              href={task.videoUrl}
              download
              className="mt-2 block text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              下载视频
            </a>
          </div>
        )}
      </div>
    </Card>
  )
}
