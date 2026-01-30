"""Storyboard generation API endpoints."""

import json
from fastapi import APIRouter, HTTPException, status
from app.models.storyboard import (
    StoryboardGenerationRequest,
    StoryboardGenerationResponse,
    StoryboardShot,
)
from app.services.thinking_service import ThinkingClient
from app.config import settings
from app.exceptions import MissingApiKeyError, ExternalAPIError

router = APIRouter(prefix="/storyboard", tags=["storyboard"])


def _get_thinking_client() -> ThinkingClient:
    """Get a Thinking client instance.

    Raises:
        MissingApiKeyError: If API key is not configured
    """
    if not settings.THINKING_API_KEY:
        raise MissingApiKeyError("THINKING")
    return ThinkingClient(
        api_key=settings.THINKING_API_KEY,
        base_url=settings.THINKING_BASE_URL,
    )


def _parse_json_response(response_text: str) -> dict:
    """Parse JSON from LLM response, handling markdown code blocks.

    Args:
        response_text: Raw response text from LLM

    Returns:
        Parsed JSON dict

    Raises:
        ValueError: If JSON cannot be parsed
    """
    # Try direct parse first
    try:
        return json.loads(response_text)
    except json.JSONDecodeError:
        pass

    # Try to extract JSON from markdown code blocks
    if "```json" in response_text:
        start = response_text.find("```json") + 7
        end = response_text.rfind("```")
        if end > start:
            json_str = response_text[start:end].strip()
            return json.loads(json_str)

    if "```" in response_text:
        start = response_text.find("```") + 3
        end = response_text.rfind("```")
        if end > start:
            json_str = response_text[start:end].strip()
            # Remove language identifier if present
            if json_str.startswith(("{", "[")):
                return json.loads(json_str)
            # Try splitting by newline and taking everything after first line
            lines = json_str.split("\n", 1)
            if len(lines) > 1 and lines[1].strip().startswith(("{", "[")):
                return json.loads(lines[1])

    raise ValueError("Could not extract JSON from response")


@router.post("/generate", response_model=StoryboardGenerationResponse)
async def generate_storyboard(request: StoryboardGenerationRequest) -> StoryboardGenerationResponse:
    """Generate detailed storyboard from script and beats.

    Args:
        request: Storyboard generation request with script, beats, and options

    Returns:
        StoryboardGenerationResponse with scene shots

    Raises:
        MissingApiKeyError: If Thinking API key is not configured
        ExternalAPIError: If the external API call fails
    """
    client = _get_thinking_client()

    try:
        response = await client.generate_storyboard(
            beats=request.beats,
            script=request.script,
            options={"language": request.language},
        )
    except Exception as e:
        raise ExternalAPIError("THINKING", str(e)) from e

    # Parse the LLM response
    try:
        content = response.get("choices", [{}])[0].get("message", {}).get("content", "{}")
        result_data = _parse_json_response(content)

        # Convert to Pydantic models
        scenes = [StoryboardShot(**scene) for scene in result_data.get("scenes", [])]

        return StoryboardGenerationResponse(
            scenes=scenes,
            totalShots=len(scenes),
        )

    except (KeyError, IndexError, ValueError) as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse LLM response: {e}",
        ) from e
