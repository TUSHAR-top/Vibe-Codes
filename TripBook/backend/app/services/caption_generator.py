"""Photo caption generation service backed by AIProvider."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from .ai_provider import get_ai_provider


async def generate_photo_caption(image_path: Path, context: dict[str, Any]) -> str:
    """Generate a concise travel caption for a photo."""
    provider = get_ai_provider()
    return await provider.generate_caption(image_path, context)
