"""OpenAI-compatible LLM client using the official openai SDK."""

from __future__ import annotations

import time
from typing import Any

from openai import APIConnectionError, APIStatusError, APITimeoutError, OpenAI, RateLimitError

from nav_agent.llm.base import AssistantMessage, LLMError, ToolCall


class OpenAICompatClient:
    """Client for OpenAI-compatible chat completions endpoints with tool calling."""

    provider_name = "openai_compat"

    def __init__(
        self,
        base_url: str,
        model: str,
        api_key: str,
        timeout: float = 60.0,
        max_retries: int = 3,
        temperature: float = 0.0,
        provider_name: str = "openai_compat",
        client: Any | None = None,
    ) -> None:
        self.provider_name = provider_name
        self.model = model
        self.max_retries = max(1, max_retries)
        self.temperature = temperature
        self._client = client or OpenAI(
            base_url=base_url,
            api_key=api_key or "dummy-key",
            timeout=timeout,
        )

    def chat(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]],
    ) -> AssistantMessage:
        last_exc: Exception | None = None
        for attempt in range(1, self.max_retries + 1):
            try:
                resp = self._client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    tools=tools,
                    tool_choice="auto",
                    temperature=self.temperature,
                )
                choice_msg = resp.choices[0].message
                raw_calls = getattr(choice_msg, "tool_calls", None) or []
                parsed_calls = [
                    ToolCall(
                        id=tc.id,
                        name=tc.function.name,
                        arguments=tc.function.arguments or "{}",
                    )
                    for tc in raw_calls
                ]
                return AssistantMessage(
                    content=getattr(choice_msg, "content", None),
                    tool_calls=parsed_calls,
                )
            except (RateLimitError, APITimeoutError, APIConnectionError, APIStatusError) as exc:
                last_exc = exc
                status = getattr(exc, "status_code", None)
                # Retry on transient 429 / 5xx / network errors
                if status is not None and status < 500 and status != 429:
                    raise LLMError(f"LLM API error ({status}): {exc}") from exc
                if attempt < self.max_retries:
                    time.sleep(min(2.0 ** (attempt - 1), 4.0))
            except Exception as exc:
                last_exc = exc
                if attempt < self.max_retries:
                    time.sleep(0.5)

        raise LLMError(f"LLM call failed after {self.max_retries} attempts: {last_exc}") from last_exc
