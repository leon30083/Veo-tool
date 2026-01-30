/**
 * Workflow statistics hook.
 *
 * Provides statistics for the homepage status overview.
 */

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'veo-workflow'

interface StoredWorkflowState {
  characters: unknown[]
  videoTaskIds: string[]
}

interface WorkflowStats {
  characters: number
  processing: number
  queued: number
  completed: number
}

/**
 * Hook to get workflow statistics from localStorage.
 */
export function useWorkflowStats(): WorkflowStats {
  const [stats, setStats] = useState<WorkflowStats>({
    characters: 0,
    processing: 0,
    queued: 0,
    completed: 0,
  })

  useEffect(() => {
    // Load stats from localStorage
    const loadStats = () => {
      if (typeof window === 'undefined') {
        return
      }

      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
          const parsed = JSON.parse(saved) as StoredWorkflowState
          setStats({
            characters: parsed.characters?.length || 0,
            // For task statuses, we'd need to query the backend
            // These will be updated once we implement the stats API
            processing: 0,
            queued: 0,
            completed: 0,
          })
        }
      } catch (error) {
        console.error('Failed to load workflow stats:', error)
      }
    }

    loadStats()

    // Listen for storage changes to update stats in real-time
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        loadStats()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  return stats
}
