"""LLM client protocol and message/tool-call dataclasses."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Protocol


class LLMError(RuntimeError):
    """Raised when an LLM provider call fails after bounded retries."""


@dataclass(frozen=True)
class ToolCall:
    """A single tool invocation requested by the LLM."""

    id: str
    name: str
    arguments: str


@dataclass(frozen=True)
class AssistantMessage:
    """Normalized assistant response from any LLM provider."""

    content: str | None = None
    tool_calls: list[ToolCall] = field(default_factory=list)


class LLMClient(Protocol):
    """Protocol implemented by all LLM provider backends."""

    provider_name: str

    def chat(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]],
    ) -> AssistantMessage:
        """Send chat messages and tool definitions, returning an AssistantMessage."""
        ...
