"""Pydantic models for image generation endpoints."""

from pydantic import BaseModel, Field
from typing import Literal


class ImageGenerationBaseRequest(BaseModel):
    """Base request for image generation."""

    prompt: str = Field(..., min_length=1, max_length=4000, description="Image generation prompt")
    model: str = Field(
        default="gemini-2.0-flash-exp",
        description="Model to use for generation",
    )
    size: Literal["256x256", "512x512", "1024x1024", "1792x1024", "1024x1792"] = Field(
        default="1024x1024", description="Image size"
    )


class CharacterImageRequest(ImageGenerationBaseRequest):
    """Request for character reference image generation."""

    characterName: str = Field(..., min_length=1, max_length=100, description="Character name")
    style: str = Field(
        default="anime style, clean character sheet, white background",
        description="Visual style for the character sheet",
    )


class SceneImageRequest(ImageGenerationBaseRequest):
    """Request for scene preview image generation."""

    sceneDescription: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="Scene description",
    )
    style: str = Field(
        default="cinematic, high quality, detailed",
        description="Visual style for the scene",
    )


class ImageGenerationResponse(BaseModel):
    """Response from image generation."""

    url: str = Field(..., description="URL to generated image")
    revisedPrompt: str | None = Field(
        default=None, description="Revised prompt used by the API"
    )
