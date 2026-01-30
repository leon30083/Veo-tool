/**
 * Backend API client for Veo-tool.
 *
 * Provides typed methods to interact with the FastAPI backend.
 */

import type {
  ScriptBeat,
  ScriptAnalysisRequest,
  ScriptAnalysisResponse,
  Character,
  CharacterExtractionRequest,
  CharacterExtractionResponse,
  StoryboardScene,
  StoryboardGenerationRequest,
  StoryboardGenerationResponse,
  VideoGenerationRequest,
  VideoGenerationResponse,
  TaskStatusResponse,
} from '@veo/types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

/**
 * Backend API client with typed methods.
 */
export const backendApi = {
  // ========================================================================
  // Script Analysis Endpoints
  // ========================================================================

  /**
   * Analyze a script and extract beats.
   * POST /api/script/analyze
   */
  analyzeScript: async (request: ScriptAnalysisRequest): Promise<ScriptAnalysisResponse> => {
    const response = await fetch(`${API_BASE}/api/script/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    if (!response.ok) {
      throw new Error(`Script analysis failed: ${response.statusText}`)
    }
    return response.json()
  },

  /**
   * Extract characters from a script.
   * POST /api/script/characters
   */
  extractCharacters: async (request: CharacterExtractionRequest): Promise<CharacterExtractionResponse> => {
    const response = await fetch(`${API_BASE}/api/script/characters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    if (!response.ok) {
      throw new Error(`Character extraction failed: ${response.statusText}`)
    }
    return response.json()
  },

  // ========================================================================
  // Video Generation Endpoints
  // ========================================================================

  /**
   * Create a new video generation task.
   * POST /api/video/create
   */
  createVideoTask: async (request: VideoGenerationRequest): Promise<VideoGenerationResponse> => {
    const response = await fetch(`${API_BASE}/api/video/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    if (!response.ok) {
      throw new Error(`Video task creation failed: ${response.statusText}`)
    }
    return response.json()
  },

  /**
   * Get the status of a video generation task.
   * GET /api/video/status/{task_id}
   */
  getVideoTaskStatus: async (taskId: string, platform: string = 'JUXIN'): Promise<TaskStatusResponse> => {
    const response = await fetch(`${API_BASE}/api/video/status/${taskId}?platform=${platform}`)
    if (!response.ok) {
      throw new Error(`Task status query failed: ${response.statusText}`)
    }
    return response.json()
  },

  // ========================================================================
  // Image Generation Endpoints
  // ========================================================================

  /**
   * Generate a character reference image.
   * POST /api/image/character
   */
  generateCharacterImage: async (
    prompt: string,
    characterName: string,
    options?: { model?: string; size?: string; style?: string }
  ): Promise<{ url: string; revisedPrompt?: string }> => {
    const response = await fetch(`${API_BASE}/api/image/character`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        characterName,
        model: options?.model || 'gemini-2.0-flash-exp',
        size: options?.size || '1024x1024',
        style: options?.style || 'anime style, clean character sheet, white background',
      }),
    })
    if (!response.ok) {
      throw new Error(`Character image generation failed: ${response.statusText}`)
    }
    return response.json()
  },

  /**
   * Generate a scene preview image.
   * POST /api/image/scene
   */
  generateSceneImage: async (
    prompt: string,
    sceneDescription: string,
    options?: { model?: string; size?: string; style?: string }
  ): Promise<{ url: string; revisedPrompt?: string }> => {
    const response = await fetch(`${API_BASE}/api/image/scene`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        sceneDescription,
        model: options?.model || 'gemini-2.0-flash-exp',
        size: options?.size || '1920x1080',
        style: options?.style || 'cinematic, high quality, detailed',
      }),
    })
    if (!response.ok) {
      throw new Error(`Scene image generation failed: ${response.statusText}`)
    }
    return response.json()
  },

  // ========================================================================
  // Storyboard Generation Endpoints
  // ========================================================================

  /**
   * Generate detailed storyboard from script and beats.
   * POST /api/storyboard/generate
   */
  generateStoryboard: async (request: StoryboardGenerationRequest): Promise<StoryboardGenerationResponse> => {
    const response = await fetch(`${API_BASE}/api/storyboard/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    if (!response.ok) {
      throw new Error(`Storyboard generation failed: ${response.statusText}`)
    }
    return response.json()
  },
}

// Re-export types for convenience
export type {
  ScriptBeat,
  Character,
  StoryboardScene,
  VideoGenerationRequest,
  VideoGenerationResponse,
  TaskStatusResponse,
}
