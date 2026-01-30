/**
 * Shared TypeScript types for Veo-tool
 */

// ============================================================================
// Workflow Data Structures
// ============================================================================

/**
 * A single beat (scene) from script analysis
 */
export interface ScriptBeat {
  /** Beat index (starting from 1) */
  index: number;
  /** Estimated start time (e.g., "0s", "10s") */
  time_start: string;
  /** Brief title for the beat */
  title: string;
  /** Detailed description of what happens */
  description: string;
  /** Estimated duration in seconds */
  duration: number;
}

/**
 * Result from script analysis
 */
export interface ScriptAnalysisResult {
  /** List of beats extracted from script */
  beats: ScriptBeat[];
  /** Total duration in seconds */
  total_duration: number;
  /** Number of beats */
  beat_count: number;
}

/**
 * A single storyboard scene/shot
 */
export interface StoryboardScene {
  /** Corresponding beat index */
  beat_index: number;
  /** Shot type (close-up, medium, wide, etc.) */
  shot_type: string;
  /** Shot duration in seconds */
  duration: number;
  /** Dialogue (if applicable) */
  dialogue?: string;
  /** Visual description of the scene */
  scene_description: string;
  /** Camera movement instructions (optional) */
  camera_movement?: string;
}

/**
 * Character extracted from script
 */
export interface Character {
  /** Unique character ID */
  id: string;
  /** Character name */
  name: string;
  /** Physical appearance description */
  description: string;
  /** Visual style tags */
  visual_tags: string[];
  /** Detailed prompt for character reference image generation */
  characterSheetPrompt: string;
  /** URL to generated character reference image */
  imageUrl?: string;
}

/**
 * Video generation task status
 */
export type VideoTaskStatus = 'pending' | 'processing' | 'completed' | 'failed';

/**
 * Video generation task
 */
export interface VideoTask {
  /** Unique task ID */
  id: string;
  /** Current task status */
  status: VideoTaskStatus;
  /** Video generation prompt */
  prompt: string;
  /** Model used (e.g., "sora-2-all") */
  model: string;
  /** Video size (e.g., "1920x1080") */
  size: string;
  /** Video duration in seconds */
  seconds: number;
  /** URL to generated video (when completed) */
  videoUrl?: string;
  /** Task creation timestamp */
  createdAt: string;
  /** Progress percentage (0-100) when processing */
  progress?: number;
  /** Error message (if failed) */
  error?: string;
}

// ============================================================================
// API Configuration
// ============================================================================

/**
 * API provider type
 */
export type APIProviderName = 'JUXIN' | 'ZHENZHEN';

/**
 * API provider configuration
 */
export interface APIProvider {
  /** Provider name */
  name: APIProviderName;
  /** Base URL for API requests */
  baseUrl: string;
  /** API key for authentication */
  apiKey: string;
  /** Default model to use */
  defaultModel: string;
}

/**
 * Application settings
 */
export interface AppSettings {
  /** Output language (zh, en, ja) */
  language: 'zh' | 'en' | 'ja';
  /** Text model to use for analysis */
  textModel: string;
  /** Video time ratio (seconds per beat) */
  videoTimeRatio: number;
  /** API providers */
  soraProvider: APIProvider;
  thinkingProvider: APIProvider;
  imageProvider: APIProvider;
}

// ============================================================================
// UI State
// ============================================================================

/**
 * Current workflow step
 */
export type WorkflowStep = 'step1' | 'step2' | 'step3' | 'step4';

/**
 * Main workflow state
 */
export interface WorkflowState {
  /** Current step */
  currentStep: WorkflowStep;
  /** Original script text */
  script: string;
  /** Analyzed beats */
  beats: ScriptBeat[];
  /** Generated storyboard */
  storyboard: StoryboardScene[];
  /** Extracted characters */
  characters: Character[];
  /** Video generation tasks */
  videoTasks: VideoTask[];
}

// ============================================================================
// API Request/Response Types
// ============================================================================

/**
 * Script analysis request
 */
export interface ScriptAnalysisRequest {
  /** Script text to analyze */
  script: string;
  /** Output language */
  language?: 'zh' | 'en' | 'ja';
}

/**
 * Script analysis response
 */
export interface ScriptAnalysisResponse {
  /** Analysis result */
  result: ScriptAnalysisResult;
  /** Raw API response */
  raw?: unknown;
}

/**
 * Video generation request
 */
export interface VideoGenerationRequest {
  /** Generation prompt */
  prompt: string;
  /** Model to use */
  model: string;
  /** Video size */
  size: string;
  /** Duration in seconds */
  seconds: number;
  /** Platform to use */
  platform: APIProviderName;
}

/**
 * Video generation response
 */
export interface VideoGenerationResponse {
  /** Task ID */
  taskId: string;
  /** Task status */
  status: VideoTaskStatus;
  /** Video URL (when completed) */
  videoUrl?: string;
}

/**
 * Task status response
 */
export interface TaskStatusResponse {
  /** Task ID */
  taskId: string;
  /** Current status */
  status: VideoTaskStatus;
  /** Progress percentage (0-100) */
  progress?: number;
  /** Error message (if failed) */
  error?: string;
  /** Video URL (when completed) */
  videoUrl?: string;
}

/**
 * Character extraction request
 */
export interface CharacterExtractionRequest {
  /** Script text to extract characters from */
  script: string;
  /** Output language */
  language?: 'zh' | 'en' | 'ja';
}

/**
 * Character extraction response
 */
export interface CharacterExtractionResponse {
  /** Extracted characters */
  characters?: Character[];
  /** Raw API response */
  raw?: unknown;
}

/**
 * Storyboard generation request
 */
export interface StoryboardGenerationRequest {
  /** Script text */
  script: string;
  /** Beats to generate shots for */
  beats: Array<{
    index: number;
    time_start: string;
    title: string;
    description: string;
    duration: number;
  }>;
  /** Output language */
  language?: 'zh' | 'en' | 'ja';
  /** Number of shots per beat */
  shotsPerBeat?: number;
}

/**
 * Storyboard generation response
 */
export interface StoryboardGenerationResponse {
  /** Generated scenes/shots */
  scenes?: StoryboardScene[];
  /** Raw API response */
  raw?: unknown;
}

