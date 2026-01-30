"""Sora2/VEO API service implementation."""

from typing import Literal
import httpx
from pydantic import BaseModel


class Sora2Client:
    """Client for Sora2/VEO API across multiple platforms."""

    def __init__(self, platform: Literal["JUXIN", "ZHENZHEN"], api_key: str):
        """Initialize the Sora2 client.

        Args:
            platform: The API platform to use (JUXIN or ZHENZHEN)
            api_key: The API key for authentication
        """
        self.platform = platform
        self.api_key = api_key
        self.base_url = (
            "https://api.jxincm.cn" if platform == "JUXIN"
            else "https://ai.t8star.cn"
        )

    def get_config(self) -> dict:
        """Get platform-specific configuration."""
        if self.platform == "JUXIN":
            return {
                "defaultModel": "sora-2-all",
                "idField": "id",
                "queryEndpoint": "/api/task",
            }
        return {
            "defaultModel": "sora-2",
            "idField": "task_id",
            "queryEndpoint": "/api/task_info",
        }

    async def create_video_task(
        self, prompt: str, options: dict | None = None
    ) -> dict:
        """Create a video generation task.

        Args:
            prompt: The video generation prompt
            options: Additional options (model, size, seconds)

        Returns:
            The API response containing task ID
        """
        if options is None:
            options = {}

        config = self.get_config()
        payload = {
            "model": options.get("model", config["defaultModel"]),
            "prompt": prompt,
            "size": options.get("size", "1920x1080"),
            "seconds": options.get("seconds", 5),
        }

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/sora/v1/videos",
                json=payload,
                headers={"Authorization": f"Bearer {self.api_key}"},
            )
            return response.json()

    async def get_task_status(self, task_id: str) -> dict:
        """Get the status of a video generation task.

        Args:
            task_id: The task ID to query

        Returns:
            The task status response
        """
        config = self.get_config()
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}{config['queryEndpoint']}/{task_id}",
                headers={"Authorization": f"Bearer {self.api_key}"},
            )
            return response.json()
