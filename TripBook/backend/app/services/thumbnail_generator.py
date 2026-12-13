"""Thumbnail generation using Pillow."""

from __future__ import annotations

from pathlib import Path
from PIL import Image


def create_thumbnail(image: Image.Image, output_path: Path, max_size: int = 480) -> Path:
    """Save an optimized JPEG thumbnail preserving aspect ratio."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    thumb = image.convert("RGB").copy()
    thumb.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
    thumb.save(output_path, format="JPEG", quality=85, optimize=True)
    return output_path
