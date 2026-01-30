"""Pydantic models for storyboard generation endpoints."""

from pydantic import BaseModel, Field
from typing import Literal, Optional


class StoryboardShot(BaseModel):
    """A single storyboard shot."""

    beat_index: int = Field(..., ge=1, description="Corresponding beat index")
    shot_type: str = Field(
        ...,
        description="Shot type (close-up, medium, wide, etc.)",
    )
    duration: int = Field(..., ge=1, le=60, description="Shot duration in seconds")
    dialogue: str | None = Field(default=None, description="Dialogue (if applicable)")
    scene_description: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="Visual description of the scene",
    )
    camera_movement: str | None = Field(
        default=None,
        description="Camera movement instructions",
    )


class StoryboardGenerationRequest(BaseModel):
    """Request body for storyboard generation."""

    script: str = Field(..., min_length=10, max_length=50000, description="Original script text")
    beats: list[dict] = Field(
        ...,
        min_length=1,
        description="List of beats from script analysis",
    )
    language: Literal["zh", "en", "ja"] = Field(default="zh", description="Output language")
    shotsPerBeat: int = Field(
        default=2,
        ge=1,
        le=5,
        description="Number of shots to generate per beat",
    )


class StoryboardGenerationResponse(BaseModel):
    """Response from storyboard generation."""

    scenes: list[StoryboardShot] = Field(
        default_factory=list, description="Generated storyboard scenes"
    )
    totalShots: int = Field(..., description="Total number of shots generated")
