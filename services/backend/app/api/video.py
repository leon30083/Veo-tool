"""Video generation API endpoints."""

from datetime import datetime
from fastapi import APIRouter, HTTPException, status
from app.models.video import (
    VideoGenerationRequest,
    VideoGenerationResponse,
    TaskStatusResponse,
)
from app.services.sora_service import Sora2Client
from app.config import settings
from app.exceptions import MissingApiKeyError, ExternalAPIError, TaskNotFoundError

router = APIRouter(prefix="/video", tags=["video"])


def _get_sora_client(platform: str = "JUXIN") -> Sora2Client:
    """Get a Sora2 client instance for the specified platform.

    Args:
        platform: The platform to use (JUXIN or ZHENZHEN)

    Raises:
        MissingApiKeyError: If API key is not configured
    """
    if platform == "JUXIN":
        if not settings.JUXIN_API_KEY:
            raise MissingApiKeyError("JUXIN")
        return Sora2Client("JUXIN", settings.JUXIN_API_KEY)
    else:
        if not settings.ZHENZHEN_API_KEY:
            raise MissingApiKeyError("ZHENZHEN")
        return Sora2Client("ZHENZHEN", settings.ZHENZHEN_API_KEY)


@router.post("/create", response_model=VideoGenerationResponse)
async def create_video_task(request: VideoGenerationRequest) -> VideoGenerationResponse:
    """Create a new video generation task.

    Args:
        request: Video generation request with prompt and options

    Returns:
        VideoGenerationResponse with task ID

    Raises:
        MissingApiKeyError: If API key is not configured
        ExternalAPIError: If the external API call fails
    """
    client = _get_sora_client(request.platform)

    try:
        response = await client.create_video_task(
            prompt=request.prompt,
            options={
                "model": request.model,
                "size": request.size,
                "seconds": request.seconds,
            },
        )
    except Exception as e:
        raise ExternalAPIError(request.platform, str(e)) from e

    # Extract task ID from response (handle both 'id' and 'task_id' fields)
    task_id = response.get("id") or response.get("task_id")
    if not task_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No task ID returned from API",
        )

    return VideoGenerationResponse(
        taskId=task_id,
        status=response.get("status", "pending"),
    )


@router.get("/status/{task_id}", response_model=TaskStatusResponse)
async def get_task_status(task_id: str, platform: str = "JUXIN") -> TaskStatusResponse:
    """Get the status of a video generation task.

    Args:
        task_id: The task ID to query
        platform: The platform used (JUXIN or ZHENZHEN)

    Returns:
        TaskStatusResponse with current status and progress

    Raises:
        MissingApiKeyError: If API key is not configured
        TaskNotFoundError: If the task is not found
        ExternalAPIError: If the external API call fails
    """
    client = _get_sora_client(platform)

    try:
        response = await client.get_task_status(task_id)
    except Exception as e:
        # Check if it's a 404 error (task not found)
        if hasattr(e, "status_code") and e.status_code == 404:
            raise TaskNotFoundError(task_id) from e
        raise ExternalAPIError(platform, str(e)) from e

    # Parse the response
    status_value = response.get("status", "pending")

    return TaskStatusResponse(
        taskId=task_id,
        status=status_value,
        progress=response.get("progress"),
        error=response.get("error"),
        videoUrl=response.get("videoUrl") or response.get("video_url"),
    )
