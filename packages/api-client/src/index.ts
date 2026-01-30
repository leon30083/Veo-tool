/**
 * API Client for Veo-tool
 * Unified API calling layer for multiple platforms
 */

import type {
  APIProvider,
  APIProviderName,
  ScriptAnalysisRequest,
  ScriptAnalysisResponse,
  VideoGenerationRequest,
  VideoGenerationResponse,
  TaskStatusResponse,
  Character,
} from '@veo/types';

// ============================================================================
// Configuration
// ============================================================================

const DEFAULT_API_CONFIG: Record<APIProviderName, { baseUrl: string; defaultModel: string }> = {
  JUXIN: {
    baseUrl: 'https://api.jxincm.cn',
    defaultModel: 'sora-2-all',
  },
  ZHENZHEN: {
    baseUrl: 'https://ai.t8star.cn',
    defaultModel: 'sora-2',
  },
};

const THINKING_DEFAULT_CONFIG = {
  baseUrl: 'https://ark.cn-beijing.volces.com/api',
  defaultModel: 'doubao-seed-1.8-251228-thinking',
};

// ============================================================================
// Sora2/VEO API Client
// ============================================================================

export class Sora2Client {
  private provider: APIProviderName;
  private apiKey: string;
  private config: { baseUrl: string; defaultModel: string };

  constructor(provider: APIProviderName, apiKey: string) {
    this.provider = provider;
    this.apiKey = apiKey;
    this.config = DEFAULT_API_CONFIG[provider];
  }

  /**
   * Create a video generation task
   */
  async createVideoTask(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
    const { prompt, model, size, seconds, platform } = request;

    const payload = {
      model: model || this.config.defaultModel,
      prompt,
      size,
      seconds,
    };

    const response = await fetch(`${this.config.baseUrl}/sora/v1/videos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Sora2 API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Handle different response formats from JUXIN vs ZHENZHEN
    const taskId = this.provider === 'JUXIN' ? data.id : data.task_id;

    return {
      taskId,
      status: 'pending',
    };
  }

  /**
   * Get task status
   */
  async getTaskStatus(taskId: string): Promise<TaskStatusResponse> {
    const endpoint = this.provider === 'JUXIN' ? '/api/task' : '/api/task_info';

    const response = await fetch(`${this.config.baseUrl}${endpoint}/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Sora2 API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Map API response to our format
    return {
      taskId,
      status: this.mapStatus(data.status || data.state),
      progress: data.progress,
      error: data.error,
      videoUrl: data.video_url || data.output?.url,
    };
  }

  private mapStatus(apiStatus: string): 'pending' | 'processing' | 'completed' | 'failed' {
    const statusMap: Record<string, 'pending' | 'processing' | 'completed' | 'failed'> = {
      pending: 'pending',
      processing: 'processing',
      queue: 'pending',
      completed: 'completed',
      success: 'completed',
      failed: 'failed',
      error: 'failed',
    };
    return statusMap[apiStatus] || 'pending';
  }
}

// ============================================================================
// Thinking API Client (思包)
// ============================================================================

export class ThinkingClient {
  private apiKey: string;
  private baseUrl: string;
  private defaultModel: string;

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl || THINKING_DEFAULT_CONFIG.baseUrl;
    this.defaultModel = THINKING_DEFAULT_CONFIG.defaultModel;
  }

  /**
   * Analyze script and extract beats
   */
  async analyzeScript(request: ScriptAnalysisRequest): Promise<ScriptAnalysisResponse> {
    const { script, language = 'zh' } = request;

    const systemPrompt = this.getScriptAnalysisPrompt(language);
    const userPrompt = `请分析以下剧本，提取出所有关键拍（Beats）：\n\n${script}`;

    const response = await this.callLLM(systemPrompt, userPrompt, this.defaultModel);

    // Parse JSON from response
    const content = this.extractContent(response);
    const result = JSON.parse(content) as ScriptAnalysisResponse['result'];

    return { result, raw: response };
  }

  /**
   * Extract characters from script
   */
  async extractCharacters(script: string, language: 'zh' | 'en' | 'ja' = 'zh'): Promise<{ characters: Character[] }> {
    const systemPrompt = this.getCharacterExtractionPrompt(language);
    const userPrompt = `请从以下剧本中提取所有角色：\n\n${script}`;

    const response = await this.callLLM(systemPrompt, userPrompt, this.defaultModel);

    const content = this.extractContent(response);
    return JSON.parse(content);
  }

  /**
   * Generate storyboard from beats
   */
  async generateStoryboard(
    beats: unknown[],
    script: string,
    language: 'zh' | 'en' | 'ja' = 'zh'
  ): Promise<{ scenes: unknown[] }> {
    const systemPrompt = this.getStoryboardPrompt(language);
    const userPrompt = `请为以下剧本和Beat列表生成分镜：\n\n剧本：\n${script}\n\nBeat列表：\n${JSON.stringify(beats, null, 2)}`;

    const response = await this.callLLM(systemPrompt, userPrompt, this.defaultModel);

    const content = this.extractContent(response);
    return JSON.parse(content);
  }

  private async callLLM(systemPrompt: string, userPrompt: string, model: string): Promise<unknown> {
    const payload = {
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    };

    const response = await fetch(`${this.baseUrl}/v3/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Thinking API error: ${response.statusText}`);
    }

    return response.json();
  }

  private extractContent(response: unknown): string {
    const res = response as { choices?: Array<{ message?: { content?: string } }> };
    return res.choices?.[0]?.message?.content || '';
  }

  private getScriptAnalysisPrompt(language: 'zh' | 'en' | 'ja'): string {
    if (language === 'en') {
      return `You are a script analysis expert. Extract all the key beats from the given script.
For each beat, provide:
- index: The beat number (starting from 1)
- time_start: The estimated start time (e.g., "0s", "10s")
- title: A brief title for the beat
- description: A detailed description of what happens
- duration: Estimated duration in seconds

Return the result as JSON with this structure:
{
  "beats": [...],
  "total_duration": 40,
  "beat_count": 5
}`;
    }
    if (language === 'ja') {
      return `あなたは脚本分析の専門家です。与えられた脚本からすべての重要なシーン（ビート）を抽出してください。
各ビートには以下を含めてください：
- index: ビート番号（1から開始）
- time_start: 推定開始時刻（例："0s"、"10s"）
- title: ビートの簡潔なタイトル
- description: 何が起こるかの詳細な説明
- duration: 推定持続時間（秒）

次の構造でJSON形式で返してください：
{
  "beats": [...],
  "total_duration": 40,
  "beat_count": 5
}`;
    }
    return `你是剧本分析专家。请从给定的剧本中提取所有关键拍（Beats）。
每个Beat需要包含：
- index: Beat序号（从1开始）
- time_start: 预计开始时间（如"0s"、"10s"）
- title: Beat的简要标题
- description: 详细描述发生了什么
- duration: 预计持续时间（秒）

请以JSON格式返回，结构如下：
{
  "beats": [...],
  "total_duration": 40,
  "beat_count": 5
}`;
  }

  private getCharacterExtractionPrompt(language: 'zh' | 'en' | 'ja'): string {
    if (language === 'en') {
      return `You are a character design expert. Extract all characters from the script.
For each character, provide:
- name: Character name
- description: Physical appearance description
- visual_tags: Visual style tags (e.g., "young man", "glasses", "casual wear")
- characterSheetPrompt: Detailed prompt for character reference image generation

Return the result as JSON with this structure:
{
  "characters": [...]
}`;
    }
    if (language === 'ja') {
      return `あなたはキャラクターデザインの専門家です。脚本からすべてのキャラクターを抽出してください。
各キャラクターには以下を含めてください：
- name: キャラクター名
- description: 外見の説明
- visual_tags: ビジュアルスタイルタグ（例："若い男性"、"眼鏡"、"カジュアルウェア"）
- characterSheetPrompt: キャラクター参照画像生成用の詳細なプロンプト

次の構造でJSON形式で返してください：
{
  "characters": [...]
}`;
    }
    return `你是角色设计专家。请从剧本中提取所有角色。
每个角色需要包含：
- name: 角色名称
- description: 外貌描述
- visual_tags: 视觉风格标签（如"年轻人"、"戴眼镜"、"休闲装"）
- characterSheetPrompt: 用于生成角色参考图的详细提示词

请以JSON格式返回，结构如下：
{
  "characters": [...]
}`;
  }

  private getStoryboardPrompt(language: 'zh' | 'en' | 'ja'): string {
    if (language === 'en') {
      return `You are a storyboard artist. Generate detailed shots for each beat.
For each shot, provide:
- beat_index: The corresponding beat index
- shot_type: Shot type (close-up, medium, wide, etc.)
- duration: Shot duration in seconds
- dialogue: Any dialogue (if applicable)
- scene_description: Visual description of the scene
- camera_movement: Camera movement instructions (optional)

Return the result as JSON with this structure:
{
  "scenes": [...]
}`;
    }
    if (language === 'ja') {
      return `あなたはストーリーボードアーティストです。各ビートの詳細なショットを生成してください。
各ショットには以下を含めてください：
- beat_index: 対応するビート番号
- shot_type: ショットタイプ（クローズアップ、ミディアム、ワイドなど）
- duration: ショットの持続時間（秒）
- dialogue: セリフ（ある場合）
- scene_description: シーンの視覚的説明
- camera_movement: カメラワークの指示（オプション）

次の構造でJSON形式で返してください：
{
  "scenes": [...]
}`;
    }
    return `你是分镜艺术家。请为每个Beat生成详细的镜头。
每个镜头需要包含：
- beat_index: 对应的Beat序号
- shot_type: 镜头类型（特写、中景、远景等）
- duration: 镜头持续时间（秒）
- dialogue: 对白（如果有）
- scene_description: 场景视觉描述
- camera_movement: 镜头运动指令（可选）

请以JSON格式返回，结构如下：
{
  "scenes": [...]
}`;
  }
}

// ============================================================================
// Image Generation API Client
// ============================================================================

export class ImageGenerationClient {
  private apiKey: string;
  private baseUrl: string;
  private defaultModel: string;

  constructor(apiKey: string, baseUrl: string = 'https://api.jxincm.cn') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.defaultModel = 'gemini-2.0-flash-exp';
  }

  /**
   * Generate character reference image
   */
  async generateCharacterSheet(
    prompt: string,
    options: { model?: string; size?: string; n?: number } = {}
  ): Promise<{ urls: string[] }> {
    const { model = this.defaultModel, size = '1024x1024', n = 1 } = options;

    const payload = {
      model,
      prompt,
      size,
      n,
    };

    const response = await fetch(`${this.baseUrl}/v1/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Image API error: ${response.statusText}`);
    }

    const data = await response.json();
    const urls = data.data?.map((item: { url?: string }) => item.url).filter(Boolean) || [];

    return { urls };
  }

  /**
   * Generate scene preview image
   */
  async generateScenePreview(
    prompt: string,
    options: { model?: string; size?: string; n?: number } = {}
  ): Promise<{ urls: string[] }> {
    const { model = this.defaultModel, size = '1920x1080', n = 1 } = options;

    const payload = {
      model,
      prompt,
      size,
      n,
    };

    const response = await fetch(`${this.baseUrl}/v1/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Image API error: ${response.statusText}`);
    }

    const data = await response.json();
    const urls = data.data?.map((item: { url?: string }) => item.url).filter(Boolean) || [];

    return { urls };
  }
}
