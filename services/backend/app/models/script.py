"""Pydantic models for script analysis endpoints."""

from pydantic import BaseModel, Field
from typing import Literal


class ScriptBeat(BaseModel):
    """A single beat (scene) from script analysis."""

    index: int = Field(..., ge=1, description="Beat index (starting from 1)")
    time_start: str = Field(..., description="Estimated start time (e.g., '0s', '10s')")
    title: str = Field(..., min_length=1, max_length=200, description="Brief title for the beat")
    description: str = Field(..., min_length=1, max_length=2000, description="Detailed description")
    duration: int = Field(..., ge=1, le=300, description="Duration in seconds")


class ScriptAnalysisResult(BaseModel):
    """Result from script analysis."""

    beats: list[ScriptBeat] = Field(default_factory=list, description="List of beats extracted")
    total_duration: int = Field(..., ge=0, description="Total duration in seconds")
    beat_count: int = Field(..., ge=0, description="Number of beats")


class ScriptAnalysisRequest(BaseModel):
    """Request body for script analysis."""

    script: str = Field(..., min_length=10, max_length=50000, description="Script text to analyze")
    language: Literal["zh", "en", "ja"] = Field(
        default="zh", description="Output language"
    )
    model: str = Field(
        default="doubao-seed-1.8-251228-thinking",
        description="Model to use for analysis",
    )


class ScriptAnalysisResponse(BaseModel):
    """Response from script analysis."""

    result: ScriptAnalysisResult
    raw: dict | None = Field(default=None, description="Raw API response")


class CharacterExtractionRequest(BaseModel):
    """Request body for character extraction."""

    script: str = Field(..., min_length=10, max_length=50000, description="Script text")
    language: Literal["zh", "en", "ja"] = Field(default="zh", description="Output language")


class CharacterBase(BaseModel):
    """Base character model."""

    id: str = Field(..., min_length=1, description="Unique character ID")
    name: str = Field(..., min_length=1, max_length=100, description="Character name")
    description: str = Field(
        ...,
        min_length=1,
        max_length=1000,
        description="Physical appearance description",
    )
    visual_tags: list[str] = Field(
        default_factory=list,
        description="Visual style tags",
    )
    characterSheetPrompt: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="Prompt for character reference image",
    )


class Character(CharacterBase):
    """Character with optional image URL."""

    imageUrl: str | None = Field(default=None, description="URL to generated character image")


class CharacterExtractionResponse(BaseModel):
    """Response from character extraction."""

    characters: list[Character] = Field(default_factory=list, description="Extracted characters")
