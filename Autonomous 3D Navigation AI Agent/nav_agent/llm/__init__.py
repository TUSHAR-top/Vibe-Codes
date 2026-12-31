"""LLM provider factory."""

from __future__ import annotations

from nav_agent.config import LLMConfig
from nav_agent.llm.base import LLMClient
from nav_agent.llm.mock import MockLLMClient
from nav_agent.llm.ollama import OllamaClient
from nav_agent.llm.openai_compat import OpenAICompatClient


def create_llm_client(config: LLMConfig) -> LLMClient:
    """Instantiate the configured LLM client with zero code changes."""
    provider = config.provider.lower().strip()
    if provider == "mock":
        return MockLLMClient()
    if provider == "openai_compat":
        return OpenAICompatClient(
            base_url=config.base_url,
            model=config.model,
            api_key=config.api_key,
            timeout=config.timeout,
            max_retries=config.max_retries,
            temperature=config.temperature,
        )
    if provider == "ollama":
        return OllamaClient(
            base_url=config.ollama_base_url,
            model=config.ollama_model,
            timeout=config.timeout,
            max_retries=config.max_retries,
            temperature=config.temperature,
        )
    raise ValueError(
        f"Unsupported LLM_PROVIDER: {config.provider!r}. "
        "Expected one of: 'openai_compat', 'ollama', 'mock'."
    )
