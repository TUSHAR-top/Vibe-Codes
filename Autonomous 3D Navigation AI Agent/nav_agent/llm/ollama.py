"""Local Ollama LLM client via OpenAI-compatible /v1 endpoint."""

from __future__ import annotations

from typing import Any

from nav_agent.llm.openai_compat import OpenAICompatClient


class OllamaClient(OpenAICompatClient):
    """Ollama backend using its OpenAI-compatible /v1 API."""

    def __init__(
        self,
        base_url: str = "http://localhost:11434/v1",
        model: str = "qwen2.5:7b",
        timeout: float = 60.0,
        max_retries: int = 3,
        temperature: float = 0.0,
        client: Any | None = None,
    ) -> None:
        super().__init__(
            base_url=base_url,
            model=model,
            api_key="ollama",
            timeout=timeout,
            max_retries=max_retries,
            temperature=temperature,
            provider_name="ollama",
            client=client,
        )
