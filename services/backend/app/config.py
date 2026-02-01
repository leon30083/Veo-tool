"""Application configuration using pydantic-settings."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # API Keys
    JUXIN_API_KEY: str = ""
    ZHENZHEN_API_KEY: str = ""
    THINKING_API_KEY: str = ""
    THINKING_BASE_URL: str = "https://ark.cn-beijing.volces.com/api"
    GEMINI_API_KEY: str = ""
    GROK_API_KEY: str = ""

    # Application Configuration
    APP_NAME: str = "Veo-tool API"
    VERSION: str = "0.1.0"
    DEBUG: bool = True

    # CORS
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]

    # Database (optional)
    DATABASE_URL: str = "sqlite:///./veo.db"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",  # 忽略前端环境变量
    )


# Global settings instance
settings = Settings()
