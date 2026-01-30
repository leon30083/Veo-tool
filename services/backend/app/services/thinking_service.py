"""Thinking API service implementation (思包)."""

import httpx
from pydantic import BaseModel


class ThinkingClient:
    """Client for Thinking API (思包推理增强服务)."""

    def __init__(self, api_key: str, base_url: str = "https://ark.cn-beijing.volces.com/api"):
        """Initialize the Thinking client.

        Args:
            api_key: The API key for authentication
            base_url: The base URL for the Thinking API
        """
        self.api_key = api_key
        self.base_url = base_url
        self.default_model = "doubao-seed-1.8-251228-thinking"

    async def analyze_script(
        self, script: str, options: dict | None = None
    ) -> dict:
        """Analyze a script and extract beats.

        Args:
            script: The script text to analyze
            options: Additional options (language, model)

        Returns:
            The analysis result with beats list
        """
        if options is None:
            options = {}

        model = options.get("model", self.default_model)
        language = options.get("language", "zh")

        # Build the prompt for script analysis
        system_prompt = self._get_script_analysis_prompt(language)
        user_prompt = f"请分析以下剧本，提取出所有关键拍（Beats）：\n\n{script}"

        return await self._call_llm(system_prompt, user_prompt, model)

    async def extract_characters(
        self, script: str, options: dict | None = None
    ) -> dict:
        """Extract characters from a script.

        Args:
            script: The script text to analyze
            options: Additional options (language, model)

        Returns:
            The character list with visual descriptions
        """
        if options is None:
            options = {}

        model = options.get("model", self.default_model)
        language = options.get("language", "zh")

        system_prompt = self._get_character_extraction_prompt(language)
        user_prompt = f"请从以下剧本中提取所有角色：\n\n{script}"

        return await self._call_llm(system_prompt, user_prompt, model)

    async def generate_storyboard(
        self, beats: list, script: str, options: dict | None = None
    ) -> dict:
        """Generate detailed storyboard from beats.

        Args:
            beats: The list of beats from script analysis
            script: The original script text
            options: Additional options (language, model)

        Returns:
            The detailed storyboard with shots
        """
        if options is None:
            options = {}

        model = options.get("model", self.default_model)
        language = options.get("language", "zh")

        system_prompt = self._get_storyboard_prompt(language)
        user_prompt = f"""请为以下剧本和Beat列表生成分镜：

剧本：
{script}

Beat列表：
{beats}
"""

        return await self._call_llm(system_prompt, user_prompt, model)

    async def _call_llm(
        self, system_prompt: str, user_prompt: str, model: str
    ) -> dict:
        """Internal method to call the LLM API.

        Args:
            system_prompt: The system prompt
            user_prompt: The user prompt
            model: The model to use

        Returns:
            The API response
        """
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/v3/chat/completions",
                json=payload,
                headers={"Authorization": f"Bearer {self.api_key}"},
            )
            return response.json()

    def _get_script_analysis_prompt(self, language: str) -> str:
        """Get the system prompt for script analysis."""
        if language == "en":
            return """You are a script analysis expert. Extract all the key beats from the given script.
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
}"""
        return """你是剧本分析专家。请从给定的剧本中提取所有关键拍（Beats）。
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
}"""

    def _get_character_extraction_prompt(self, language: str) -> str:
        """Get the system prompt for character extraction."""
        if language == "en":
            return """You are a character design expert. Extract all characters from the script.
For each character, provide:
- name: Character name
- description: Physical appearance description
- visual_tags: Visual style tags (e.g., "young man", "glasses", "casual wear")
- characterSheetPrompt: Detailed prompt for character reference image generation

Return the result as JSON with this structure:
{
  "characters": [...]
}"""
        return """你是角色设计专家。请从剧本中提取所有角色。
每个角色需要包含：
- name: 角色名称
- description: 外貌描述
- visual_tags: 视觉风格标签（如"年轻人"、"戴眼镜"、"休闲装"）
- characterSheetPrompt: 用于生成角色参考图的详细提示词

请以JSON格式返回，结构如下：
{
  "characters": [...]
}"""

    def _get_storyboard_prompt(self, language: str) -> str:
        """Get the system prompt for storyboard generation."""
        if language == "en":
            return """You are a storyboard artist. Generate detailed shots for each beat.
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
}"""
        return """你是分镜艺术家。请为每个Beat生成详细的镜头。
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
}"""
