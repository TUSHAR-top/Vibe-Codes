"""Environment and LLM provider configuration."""

from __future__ import annotations

import os
from dataclasses import dataclass

from dotenv import load_dotenv


@dataclass(frozen=True)
class LLMConfig:
    """Configuration for selecting and calling the LLM provider."""

    provider: str
    base_url: str
    model: str
    api_key: str
    ollama_base_url: str
    ollama_model: str
    timeout: float
    max_retries: int
    temperature: float


def load_config(env_override: dict[str, str] | None = None) -> LLMConfig:
    """Load configuration from .env and environment variables."""
    load_dotenv(override=False)

    def _get(key: str, default: str) -> str:
        if env_override and key in env_override:
            return env_override[key]
        return os.environ.get(key, default)

    provider = _get("LLM_PROVIDER", "mock").strip().lower()
    return LLMConfig(
        provider=provider,
        base_url=_get("LLM_BASE_URL", "https://api.openai.com/v1").strip(),
        model=_get("LLM_MODEL", "gpt-4o-mini").strip(),
        api_key=_get("LLM_API_KEY", "").strip(),
        ollama_base_url=_get("OLLAMA_BASE_URL", "http://localhost:11434/v1").strip(),
        ollama_model=_get("OLLAMA_MODEL", "qwen2.5:7b").strip(),
        timeout=float(_get("LLM_TIMEOUT", "60")),
        max_retries=int(_get("LLM_MAX_RETRIES", "3")),
        temperature=float(_get("LLM_TEMPERATURE", "0.0")),
    )
