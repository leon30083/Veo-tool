# FastAPI Best Practices

## Project Structure

```
services/backend/
├── app/
│   ├── api/              # API routes
│   │   ├── video.py      # Video generation endpoints
│   │   ├── character.py  # Character management endpoints
│   │   └── script.py     # Script analysis endpoints
│   ├── models/           # Pydantic models
│   ├── services/         # Business logic
│   │   ├── sora_service.py
│   │   ├── thinking_service.py
│   │   └── image_service.py
│   └── main.py           # Application entry point
├── requirements.txt
└── pyproject.toml
```

## API Route Patterns

### Use APIRouter for organization

```python
from fastapi import APIRouter

router = APIRouter(prefix="/api/video", tags=["video"])

@router.post("/generate")
async def generate_video(request: VideoGenerationRequest):
    ...
```

### Pydantic for validation

```python
from pydantic import BaseModel, Field

class VideoGenerationRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=4000)
    model: str = "sora-2-all"
    size: str = "1920x1080"
    seconds: int = Field(5, ge=1, le=60)
```

### Async endpoints

```python
async def create_video_task(request: VideoGenerationRequest) -> VideoGenerationResponse:
    # Always use async for external API calls
    async with httpx.AsyncClient() as client:
        response = await client.post(...)
```

## Error Handling

### HTTPException for errors

```python
from fastapi import HTTPException

if not api_key:
    raise HTTPException(status_code=401, detail="API key required")
```

### Custom exception handlers

```python
@app.exception_handler(APIError)
async def api_error_handler(request, exc):
    return JSONResponse(status_code=400, content={"error": str(exc)})
```

## CORS Configuration

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Environment Variables

Use `python-dotenv` and `pydantic-settings`:

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    JUXIN_API_KEY: str
    THINKING_API_KEY: str
    DATABASE_URL: str = "sqlite:///./veo.db"

    class Config:
        env_file = ".env"

settings = Settings()
```
