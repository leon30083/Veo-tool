"""Image generation API endpoints."""

from fastapi import APIRouter, HTTPException, status
from app.models.image import (
    CharacterImageRequest,
    SceneImageRequest,
    ImageGenerationResponse,
)
from app.services.image_service import ImageGenerationClient
from app.config import settings
from app.exceptions import MissingApiKeyError, ExternalAPIError

router = APIRouter(prefix="/image", tags=["image"])


def _get_image_client() -> ImageGenerationClient:
    """Get an image generation client instance.

    Raises:
        MissingApiKeyError: If API key is not configured
    """
    if not settings.GEMINI_API_KEY:
        raise MissingApiKeyError("GEMINI")
    return ImageGenerationClient(
        api_key=settings.GEMINI_API_KEY,
        base_url="https://api.jxincm.cn",
    )


@router.post("/character", response_model=ImageGenerationResponse)
async def generate_character_image(request: CharacterImageRequest) -> ImageGenerationResponse:
    """Generate a character reference image.

    Args:
        request: Character image generation request

    Returns:
        ImageGenerationResponse with image URL

    Raises:
        MissingApiKeyError: If API key is not configured
        ExternalAPIError: If the external API call fails
    """
    client = _get_image_client()

    # Build the prompt with character name and style
    full_prompt = f"Character sheet of {request.characterName}.\n{request.prompt}\nStyle: {request.style}"

    try:
        response = await client.generate_character_sheet(
            prompt=full_prompt,
            options={
                "model": request.model,
                "size": request.size,
            },
        )
    except Exception as e:
        raise ExternalAPIError("GEMINI", str(e)) from e

    # Extract image URL from response
    try:
        data = response.get("data", [])
        if not data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="No image data returned from API",
            )

        image_url = data[0].get("url")
        if not image_url:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="No image URL returned from API",
            )

        return ImageGenerationResponse(
            url=image_url,
            revisedPrompt=response.get("revised_prompt") or data[0].get("revised_prompt"),
        )

    except (KeyError, IndexError) as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse API response: {e}",
        ) from e


@router.post("/scene", response_model=ImageGenerationResponse)
async def generate_scene_image(request: SceneImageRequest) -> ImageGenerationResponse:
    """Generate a scene preview image.

    Args:
        request: Scene image generation request

    Returns:
        ImageGenerationResponse with image URL

    Raises:
        MissingApiKeyError: If API key is not configured
        ExternalAPIError: If the external API call fails
    """
    client = _get_image_client()

    # Build the prompt with scene description and style
    full_prompt = f"{request.sceneDescription}\nStyle: {request.style}"

    try:
        response = await client.generate_scene_preview(
            prompt=full_prompt,
            options={
                "model": request.model,
                "size": request.size,
            },
        )
    except Exception as e:
        raise ExternalAPIError("GEMINI", str(e)) from e

    # Extract image URL from response
    try:
        data = response.get("data", [])
        if not data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="No image data returned from API",
            )

        image_url = data[0].get("url")
        if not image_url:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="No image URL returned from API",
            )

        return ImageGenerationResponse(
            url=image_url,
            revisedPrompt=response.get("revised_prompt") or data[0].get("revised_prompt"),
        )

    except (KeyError, IndexError) as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse API response: {e}",
        ) from e
