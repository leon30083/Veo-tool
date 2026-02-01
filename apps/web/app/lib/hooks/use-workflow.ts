/**
 * Workflow state management hook.
 *
 * Manages the global state for the 4-step video generation workflow,
 * with localStorage persistence for recovery across page reloads.
 */

import { useState, useEffect } from 'react'
import type { ScriptBeat, StoryboardScene, Character, WorkflowStep } from '@veo/types'

export type Language = 'zh' | 'en' | 'ja'

const STORAGE_KEY = 'veo-workflow'

/**
 * Stored workflow state structure.
 */
interface StoredWorkflowState {
  currentStep: WorkflowStep
  script: string
  beats: ScriptBeat[]
  storyboard: StoryboardScene[]
  characters: Character[]
  videoTaskIds: string[]
  language: Language
  timestamp: number
}

/**
 * Default empty state.
 */
const defaultState: StoredWorkflowState = {
  currentStep: 'step1',
  script: '',
  beats: [],
  storyboard: [],
  characters: [],
  videoTaskIds: [],
  language: 'zh' as Language,
  timestamp: Date.now(),
}

/**
 * Load state from localStorage.
 */
function loadState(): StoredWorkflowState {
  if (typeof window === 'undefined') {
    return defaultState
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as StoredWorkflowState
      // Validate the structure (basic check)
      if (parsed.currentStep && parsed.timestamp) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Failed to load workflow state:', error)
  }

  return defaultState
}

/**
 * Save state to localStorage.
 */
function saveState(state: StoredWorkflowState) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    state.timestamp = Date.now()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.error('Failed to save workflow state:', error)
  }
}

/**
 * Clear stored state from localStorage.
 */
export function clearWorkflowState() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY)
  }
}

/**
 * Workflow state management hook.
 *
 * Provides state and setters for the entire workflow, with automatic
 * localStorage persistence.
 *
 * @example
 * ```tsx
 * const {
 *   currentStep, setCurrentStep,
 *   script, setScript,
 *   beats, setBeats,
 *   storyboard, setStoryboard,
 *   characters, setCharacters,
 *   reset
 * } = useWorkflowState()
 * ```
 */
export function useWorkflowState() {
  const [state, setState] = useState<StoredWorkflowState>(defaultState)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load state on mount
  useEffect(() => {
    const loaded = loadState()
    setState(loaded)
    setIsLoaded(true)
  }, [])

  // Save state whenever it changes (after initial load)
  useEffect(() => {
    if (isLoaded) {
      saveState(state)
    }
  }, [state, isLoaded])

  /**
   * Reset the workflow to initial state.
   */
  const reset = () => {
    setState(defaultState)
    clearWorkflowState()
  }

  /**
   * Update a specific field in the state.
   */
  const update = <K extends keyof StoredWorkflowState>(key: K, value: StoredWorkflowState[K]) => {
    setState(prev => ({ ...prev, [key]: value }))
  }

  return {
    // Current state
    currentStep: state.currentStep,
    script: state.script,
    beats: state.beats,
    storyboard: state.storyboard,
    characters: state.characters,
    videoTaskIds: state.videoTaskIds,
    language: state.language,

    // State is loaded from localStorage
    isLoaded,

    // Setters (that persist to localStorage)
    setCurrentStep: (step: WorkflowStep) => update('currentStep', step),
    setScript: (script: string) => update('script', script),
    setBeats: (beats: ScriptBeat[]) => update('beats', beats),
    setStoryboard: (storyboard: StoryboardScene[]) => update('storyboard', storyboard),
    setCharacters: (characters: Character[]) => update('characters', characters),
    setVideoTaskIds: (ids: string[]) => update('videoTaskIds', ids),
    setLanguage: (language: Language) => update('language', language),

    // Reset function
    reset,
  }
}

/**
 * Hook to manage navigation between workflow steps.
 *
 * Ensures required data is present before allowing navigation.
 */
export function useWorkflowNavigation() {
  const {
    currentStep,
    setCurrentStep,
    script,
    beats,
    storyboard,
    characters,
  } = useWorkflowState()

  /**
   * Check if we can move to the next step.
   */
  const canGoToStep = (step: WorkflowStep): boolean => {
    switch (step) {
      case 'step1':
        return true
      case 'step2':
        return script.length > 0 && beats.length > 0
      case 'step3':
        return beats.length > 0
      case 'step4':
        return storyboard.length > 0
      default:
        return false
    }
  }

  /**
   * Navigate to a specific step if allowed.
   */
  const goToStep = (step: WorkflowStep) => {
    if (canGoToStep(step)) {
      setCurrentStep(step)
    } else {
      console.warn(`Cannot navigate to ${step}: requirements not met`)
    }
  }

  /**
   * Go to the next step.
   */
  const goNext = () => {
    const steps: WorkflowStep[] = ['step1', 'step2', 'step3', 'step4']
    const currentIndex = steps.indexOf(currentStep)
    if (currentIndex < steps.length - 1) {
      goToStep(steps[currentIndex + 1])
    }
  }

  /**
   * Go to the previous step.
   */
  const goPrevious = () => {
    const steps: WorkflowStep[] = ['step1', 'step2', 'step3', 'step4']
    const currentIndex = steps.indexOf(currentStep)
    if (currentIndex > 0) {
      goToStep(steps[currentIndex - 1])
    }
  }

  return {
    currentStep,
    goToStep,
    goNext,
    goPrevious,
    canGoToStep,
  }
}
