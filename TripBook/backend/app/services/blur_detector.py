"""Blur detection using OpenCV Variance of Laplacian."""

from __future__ import annotations

import cv2
import numpy as np
from PIL import Image


def calculate_sharpness(image: Image.Image) -> float:
    """Compute Variance of Laplacian as a sharpness metric (higher = sharper)."""
    rgb = np.array(image.convert("RGB"))
    # Resize large images for consistent, fast sharpness scoring
    h, w = rgb.shape[:2]
    max_dim = max(h, w)
    if max_dim > 1024:
        scale = 1024.0 / max_dim
        rgb = cv2.resize(rgb, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    variance = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    return round(variance, 2)


def is_blurry(sharpness_score: float, threshold: float = 85.0) -> bool:
    """Return True when sharpness falls below threshold."""
    return sharpness_score < threshold
