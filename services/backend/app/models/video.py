"""Pydantic models for video generation endpoints."""

from pydantic import BaseModel, Field
from typing import Literal, Optional


class VideoGenerationRequest(BaseModel):
    """Request body for video generation."""

    prompt: str = Field(..., min_length=1, max_length=4000, description="Video generation prompt")
    model: str = Field(default="sora-2-all", description="Model to use")
    size: Literal[
        "1920x1080", "1080x1920", "1080x1080", "1440x2560", "2560x1440"
    ] = Field(default="1920x1080", description="Video size")
    seconds: int = Field(default=5, ge=1, le=60, description="Duration in seconds")
    platform: Literal["JUXIN", "ZHENZHEN"] = Field(
        default="JUXIN", description="API platform to use"
    )


class VideoTaskStatus(BaseModel):
    """Video task status model."""

    id: str = Field(..., description="Task ID")
    status: Literal["pending", "processing", "completed", "failed"] = Field(
        ..., description="Current status"
    )
    prompt: str = Field(..., description="Original prompt")
    model: str = Field(..., description="Model used")
    size: str = Field(..., description="Video size")
    seconds: int = Field(..., description="Duration in seconds")
    videoUrl: str | None = Field(default=None, description="URL to generated video")
    createdAt: str = Field(..., description="Creation timestamp")
    progress: int | None = Field(default=None, ge=0, le=100, description="Progress percentage")
    error: str | None = Field(default=None, description="Error message if failed")


class VideoGenerationResponse(BaseModel):
    """Response from video generation."""

    taskId: str = Field(..., description="Created task ID")
    status: Literal["pending", "processing", "completed", "failed"] = Field(
        ..., description="Initial task status"
    )


class TaskStatusResponse(BaseModel):
    """Response from task status query."""

    taskId: str = Field(..., description="Task ID")
    status: Literal["pending", "processing", "completed", "failed"] = Field(
        ..., description="Current status"
    )
    progress: int | None = Field(default=None, ge=0, le=100, description="Progress percentage")
    error: str | None = Field(default=None, description="Error message if failed")
    videoUrl: str | None = Field(default=None, description="Video URL when completed")
