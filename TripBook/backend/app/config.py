"""Application configuration loaded from environment variables."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    """Centralized configuration for MemoryBook AI backend."""

    app_name: str = "MemoryBook AI"
    app_env: str = "development"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    # Storage paths (no hardcoded absolute paths; relative to repo root by default)
    database_path: Path = ROOT_DIR / "database" / "memorybook.db"
    templates_dir: Path = ROOT_DIR / "templates"
    uploads_dir: Path = ROOT_DIR / "uploads"
    generated_books_dir: Path = ROOT_DIR / "generated_books"
    assets_dir: Path = ROOT_DIR / "assets"

    # Image processing thresholds
    blur_threshold: float = 85.0
    duplicate_hash_threshold: int = 6
    max_upload_size_mb: int = 25
    thumbnail_size: int = 480

    # Local AI (Ollama)
    ai_provider: str = "ollama"
    ollama_base_url: str = "http://localhost:11434"
    ollama_text_model: str = "llama3.2"
    ollama_vision_model: str = "smolvlm"

    model_config = SettingsConfigDict(
        env_file=str(ROOT_DIR / ".env"),
        env_prefix="MEMORYBOOK_",
        extra="ignore",
    )


settings = Settings()

# Ensure required runtime directories exist
for _dir in (
    settings.database_path.parent,
    settings.uploads_dir,
    settings.generated_books_dir,
    settings.templates_dir,
    settings.assets_dir,
):
    _dir.mkdir(parents=True, exist_ok=True)
