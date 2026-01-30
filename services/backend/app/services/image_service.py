"""Image generation API service implementation."""

import httpx
from pydantic import BaseModel


class ImageGenerationClient:
    """Client for image generation APIs (Gemini/Grok Image)."""

    def __init__(self, api_key: str, base_url: str = "https://api.jxincm.cn"):
        """Initialize the image generation client.

        Args:
            api_key: The API key for authentication
            base_url: The base URL for the image API
        """
        self.api_key = api_key
        self.base_url = base_url
        self.default_model = "gemini-2.0-flash-exp"

    async def generate_character_sheet(
        self,
        prompt: str,
        options: dict | None = None,
    ) -> dict:
        """Generate a character reference image.

        Args:
            prompt: The character description prompt
            options: Additional options (model, size, style)

        Returns:
            The API response with image URL
        """
        if options is None:
            options = {}

        payload = {
            "model": options.get("model", self.default_model),
            "prompt": prompt,
            "size": options.get("size", "1024x1024"),
            "n": options.get("n", 1),
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/v1/images/generations",
                json=payload,
                headers={"Authorization": f"Bearer {self.api_key}"},
            )
            return response.json()

    async def generate_scene_preview(
        self,
        prompt: str,
        options: dict | None = None,
    ) -> dict:
        """Generate a scene preview image.

        Args:
            prompt: The scene description prompt
            options: Additional options (model, size, style)

        Returns:
            The API response with image URL
        """
        if options is None:
            options = {}

        payload = {
            "model": options.get("model", self.default_model),
            "prompt": prompt,
            "size": options.get("size", "1920x1080"),
            "n": options.get("n", 1),
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/v1/images/generations",
                json=payload,
                headers={"Authorization": f"Bearer {self.api_key}"},
            )
            return response.json()
