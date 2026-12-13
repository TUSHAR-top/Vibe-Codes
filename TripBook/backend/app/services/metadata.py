"""EXIF, histogram, brightness, orientation, and face metadata extraction."""

from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import ExifTags, Image


_CASCADE_CLS = getattr(cv2, "CascadeClassifier", None) or getattr(
    getattr(cv2, "objdetect", None), "CascadeClassifier", None
)
_FACE_CASCADE = (
    _CASCADE_CLS(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    if _CASCADE_CLS is not None and hasattr(cv2, "data")
    else None
)


def detect_orientation(width: int, height: int) -> str:
    """Classify image orientation as landscape, portrait, or square."""
    ratio = width / max(height, 1)
    if ratio > 1.08:
        return "landscape"
    if ratio < 0.92:
        return "portrait"
    return "square"


def extract_exif(image: Image.Image) -> dict[str, Any]:
    """Extract key EXIF fields including DateTimeOriginal and camera info."""
    exif_data: dict[str, Any] = {}
    try:
        raw_exif = image.getexif()
        if not raw_exif:
            return exif_data
        for tag_id, value in raw_exif.items():
            tag_name = ExifTags.TAGS.get(tag_id, str(tag_id))
            if tag_name in ("DateTimeOriginal", "DateTime", "Make", "Model", "Orientation"):
                exif_data[tag_name] = str(value)
    except Exception:
        pass
    return exif_data


def parse_taken_at(exif_data: dict[str, Any]) -> str | None:
    """Parse EXIF DateTimeOriginal into ISO format if available."""
    raw = exif_data.get("DateTimeOriginal") or exif_data.get("DateTime")
    if not raw:
        return None
    for fmt in ("%Y:%m:%d %H:%M:%S", "%Y-%m-%d %H:%M:%S"):
        try:
            return datetime.strptime(raw.strip(), fmt).isoformat()
        except ValueError:
            continue
    return None


def analyze_brightness_and_colors(image: Image.Image) -> tuple[float, list[str]]:
    """Compute mean brightness (0-255) and top 3 dominant hex colors via histogram/quantization."""
    small = image.convert("RGB").resize((96, 96), Image.Resampling.BILINEAR)
    arr = np.array(small)
    gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
    brightness = round(float(np.mean(gray)), 2)

    quantized = small.quantize(colors=3, method=Image.Quantize.MEDIANCUT).convert("RGB")
    palette_colors = quantized.getcolors(maxcolors=96 * 96) or []
    palette_colors.sort(key=lambda item: item[0], reverse=True)
    hex_colors = [f"#{r:02x}{g:02x}{b:02x}" for _, (r, g, b) in palette_colors[:3]]
    return brightness, hex_colors


def detect_faces(image: Image.Image) -> list[dict[str, float]]:
    """Detect faces and return normalized bounding boxes (0.0-1.0) so crops preserve faces."""
    if _FACE_CASCADE is None or _FACE_CASCADE.empty():
        return []
    rgb = np.array(image.convert("RGB"))
    h, w = rgb.shape[:2]
    scale = 1.0
    if max(h, w) > 800:
        scale = 800.0 / max(h, w)
        rgb = cv2.resize(rgb, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    faces = _FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.15, minNeighbors=5, minSize=(30, 30))
    sh, sw = gray.shape[:2]
    boxes: list[dict[str, float]] = []
    for (x, y, fw, fh) in faces:
        boxes.append(
            {
                "x": round(float(x / sw), 4),
                "y": round(float(y / sh), 4),
                "w": round(float(fw / sw), 4),
                "h": round(float(fh / sh), 4),
            }
        )
    return boxes


def build_metadata_json(
    *,
    original_filename: str,
    width: int,
    height: int,
    orientation: str,
    sharpness_score: float,
    brightness_score: float,
    quality_score: float,
    phash: str,
    dominant_colors: list[str],
    face_boxes: list[dict[str, float]],
    exif: dict[str, Any],
    taken_at: str | None,
) -> dict[str, Any]:
    """Assemble structured metadata JSON for storage and AI layout."""
    return {
        "original_filename": original_filename,
        "dimensions": {"width": width, "height": height},
        "orientation": orientation,
        "sharpness_score": sharpness_score,
        "brightness_score": brightness_score,
        "quality_score": quality_score,
        "phash": phash,
        "dominant_colors": dominant_colors,
        "face_boxes": face_boxes,
        "exif": exif,
        "taken_at": taken_at,
    }
