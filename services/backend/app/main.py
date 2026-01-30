"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api import script, video, image, storyboard

app = FastAPI(
    title="Veo-tool API",
    description="AI-assisted video generation tool backend",
    version="0.1.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(script.router, prefix="/api")
app.include_router(video.router, prefix="/api")
app.include_router(image.router, prefix="/api")
app.include_router(storyboard.router, prefix="/api")


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Veo-tool API",
        "version": "0.1.0",
        "docs": "/api/docs",
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy", "version": settings.VERSION}
