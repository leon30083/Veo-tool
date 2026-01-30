"""Script analysis API endpoints."""

import json
from fastapi import APIRouter, HTTPException, status
from app.models.script import (
    ScriptAnalysisRequest,
    ScriptAnalysisResponse,
    ScriptBeat,
    ScriptAnalysisResult,
    CharacterExtractionRequest,
    CharacterExtractionResponse,
    Character,
)
from app.services.thinking_service import ThinkingClient
from app.config import settings
from app.exceptions import MissingApiKeyError, ExternalAPIError

router = APIRouter(prefix="/script", tags=["script"])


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


@router.post("/analyze", response_model=ScriptAnalysisResponse)
async def analyze_script(request: ScriptAnalysisRequest) -> ScriptAnalysisResponse:
    """Analyze a script and extract beats.

    Args:
        request: Script analysis request with script text and options

    Returns:
        ScriptAnalysisResponse with beats list

    Raises:
        MissingApiKeyError: If Thinking API key is not configured
        ExternalAPIError: If the external API call fails
    """
    client = _get_thinking_client()

    try:
        response = await client.analyze_script(
            script=request.script,
            options={"language": request.language, "model": request.model},
        )
    except Exception as e:
        raise ExternalAPIError("THINKING", str(e)) from e

    # Parse the LLM response
    try:
        content = response.get("choices", [{}])[0].get("message", {}).get("content", "{}")
        result_data = _parse_json_response(content)

        # Convert to Pydantic models
        beats = [ScriptBeat(**beat) for beat in result_data.get("beats", [])]
        result = ScriptAnalysisResult(
            beats=beats,
            total_duration=result_data.get("total_duration", sum(b.duration for b in beats)),
            beat_count=result_data.get("beat_count", len(beats)),
        )

        return ScriptAnalysisResponse(result=result, raw=response)

    except (KeyError, IndexError, ValueError) as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse LLM response: {e}",
        ) from e


@router.post("/characters", response_model=CharacterExtractionResponse)
async def extract_characters(request: CharacterExtractionRequest) -> CharacterExtractionResponse:
    """Extract characters from a script.

    Args:
        request: Character extraction request with script text and options

    Returns:
        CharacterExtractionResponse with character list

    Raises:
        MissingApiKeyError: If Thinking API key is not configured
        ExternalAPIError: If the external API call fails
    """
    client = _get_thinking_client()

    try:
        response = await client.extract_characters(
            script=request.script,
            options={"language": request.language},
        )
    except Exception as e:
        raise ExternalAPIError("THINKING", str(e)) from e

    # Parse the LLM response
    try:
        content = response.get("choices", [{}])[0].get("message", {}).get("content", "{}")
        result_data = _parse_json_response(content)

        # Convert to Pydantic models, generating IDs for characters
        characters = []
        for i, char_data in enumerate(result_data.get("characters", [])):
            char_data["id"] = f"char_{i + 1}"
            characters.append(Character(**char_data))

        return CharacterExtractionResponse(characters=characters)

    except (KeyError, IndexError, ValueError) as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse LLM response: {e}",
        ) from e
