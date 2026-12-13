"""Perceptual hash duplicate detection using imagehash."""

from __future__ import annotations

import imagehash
from PIL import Image


def compute_phash(image: Image.Image) -> str:
    """Compute perceptual hash (pHash) hex string for an image."""
    return str(imagehash.phash(image))


def is_duplicate_hash(candidate_hex: str, existing_hashes: list[str], threshold: int = 6) -> bool:
    """Return True if candidate_hex is within Hamming distance <= threshold of any existing hash."""
    if not existing_hashes:
        return False
    candidate = imagehash.hex_to_hash(candidate_hex)
    for existing in existing_hashes:
        try:
            other = imagehash.hex_to_hash(existing)
            if (candidate - other) <= threshold:
                return True
        except Exception:
            continue
    return False
