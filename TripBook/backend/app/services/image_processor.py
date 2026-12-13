"""End-to-end image ingestion, validation, quality scoring, and AI metadata pipeline."""

from __future__ import annotations

import json
import uuid
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps, UnidentifiedImageError

from ..config import settings
from ..db import db_session, log_event, utc_now_iso
from .blur_detector import calculate_sharpness, is_blurry
from .caption_generator import generate_photo_caption
from .duplicate_detector import compute_phash, is_duplicate_hash
from .metadata import (
    analyze_brightness_and_colors,
    build_metadata_json,
    detect_faces,
    detect_orientation,
    extract_exif,
    parse_taken_at,
)
from .thumbnail_generator import create_thumbnail


def compute_quality_score(
    sharpness: float,
    brightness: float,
    width: int,
    height: int,
    has_faces: bool,
) -> float:
    """Estimate overall photo quality score on a 0-100 scale."""
    sharp_norm = min(sharpness / 350.0, 1.0) * 45.0
    # Ideal mean brightness is around 128
    bright_diff = abs(brightness - 128.0) / 128.0
    bright_norm = max(0.0, 1.0 - bright_diff) * 25.0
    megapixels = (width * height) / 1_000_000.0
    res_norm = min(megapixels / 4.0, 1.0) * 20.0
    face_bonus = 10.0 if has_faces else 5.0
    return round(min(100.0, sharp_norm + bright_norm + res_norm + face_bonus), 1)


async def process_uploaded_files(
    project_id: str,
    destination: str,
    files: list[tuple[str, bytes]],
) -> dict[str, Any]:
    """Process a batch of uploaded photos, persist metadata, and record AIResults."""
    project_upload_dir = settings.uploads_dir / project_id
    project_thumb_dir = project_upload_dir / "thumbs"
    project_upload_dir.mkdir(parents=True, exist_ok=True)
    project_thumb_dir.mkdir(parents=True, exist_ok=True)

    with db_session() as conn:
        existing_rows = conn.execute(
            "SELECT phash FROM Photos WHERE project_id = ?", (project_id,)
        ).fetchall()
    existing_hashes = [r["phash"] for r in existing_rows]

    processed_photos: list[dict[str, Any]] = []
    errors: list[dict[str, str]] = []
    duplicates_removed = 0
    blurred_removed = 0
    quality_scores: list[float] = []

    for idx, (original_filename, content) in enumerate(files):
        max_bytes = settings.max_upload_size_mb * 1024 * 1024
        if len(content) > max_bytes:
            errors.append(
                {
                    "filename": original_filename,
                    "error": f"File exceeds {settings.max_upload_size_mb}MB limit.",
                }
            )
            continue

        photo_id = str(uuid.uuid4())
        ext = Path(original_filename).suffix.lower() or ".jpg"
        if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
            ext = ".jpg"
        saved_name = f"{photo_id}{ext}"
        saved_path = project_upload_dir / saved_name
        thumb_path = project_thumb_dir / f"{photo_id}.jpg"

        try:
            saved_path.write_bytes(content)
            with Image.open(saved_path) as raw_img:
                raw_img.verify()
            with Image.open(saved_path) as opened:
                exif = extract_exif(opened)
                taken_at = parse_taken_at(exif)
                img = ImageOps.exif_transpose(opened).convert("RGB")
        except (UnidentifiedImageError, OSError, Exception) as exc:
            if saved_path.exists():
                saved_path.unlink(missing_ok=True)
            errors.append({"filename": original_filename, "error": f"Corrupt or unsupported image: {exc}"})
            log_event("WARNING", "image_processor", f"Rejected corrupt image {original_filename}", {"error": str(exc)})
            continue

        width, height = img.size
        orientation = detect_orientation(width, height)
        sharpness = calculate_sharpness(img)
        blurry_flag = is_blurry(sharpness, settings.blur_threshold)
        brightness, dominant_colors = analyze_brightness_and_colors(img)
        phash = compute_phash(img)
        duplicate_flag = is_duplicate_hash(phash, existing_hashes, settings.duplicate_hash_threshold)
        if not duplicate_flag:
            existing_hashes.append(phash)

        face_boxes = detect_faces(img)
        quality = compute_quality_score(sharpness, brightness, width, height, len(face_boxes) > 0)
        create_thumbnail(img, thumb_path, settings.thumbnail_size)

        is_selected = not duplicate_flag and not blurry_flag
        if duplicate_flag:
            duplicates_removed += 1
        if blurry_flag and not duplicate_flag:
            blurred_removed += 1
        quality_scores.append(quality)

        caption = await generate_photo_caption(
            thumb_path,
            {"destination": destination, "orientation": orientation, "index": idx},
        )

        metadata = build_metadata_json(
            original_filename=original_filename,
            width=width,
            height=height,
            orientation=orientation,
            sharpness_score=sharpness,
            brightness_score=brightness,
            quality_score=quality,
            phash=phash,
            dominant_colors=dominant_colors,
            face_boxes=face_boxes,
            exif=exif,
            taken_at=taken_at,
        )

        rel_file_url = f"/uploads/{project_id}/{saved_name}"
        rel_thumb_url = f"/uploads/{project_id}/thumbs/{photo_id}.jpg"
        now = utc_now_iso()

        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO Photos (
                    id, project_id, filename, original_filename, file_path, thumbnail_path,
                    width, height, orientation, sharpness_score, brightness_score, quality_score,
                    is_duplicate, is_blurry, is_selected, caption, taken_at, phash,
                    dominant_colors, has_faces, face_boxes, metadata_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    photo_id,
                    project_id,
                    saved_name,
                    original_filename,
                    rel_file_url,
                    rel_thumb_url,
                    width,
                    height,
                    orientation,
                    sharpness,
                    brightness,
                    quality,
                    int(duplicate_flag),
                    int(blurry_flag),
                    int(is_selected),
                    caption,
                    taken_at,
                    phash,
                    json.dumps(dominant_colors),
                    int(len(face_boxes) > 0),
                    json.dumps(face_boxes),
                    json.dumps(metadata),
                    now,
                ),
            )
            # Set project cover image if not set yet
            conn.execute(
                "UPDATE Projects SET cover_image = COALESCE(cover_image, ?), updated_at = ? WHERE id = ?",
                (rel_thumb_url, now, project_id),
            )

        processed_photos.append(
            {
                "id": photo_id,
                "project_id": project_id,
                "filename": saved_name,
                "original_filename": original_filename,
                "file_path": rel_file_url,
                "thumbnail_path": rel_thumb_url,
                "width": width,
                "height": height,
                "orientation": orientation,
                "sharpness_score": sharpness,
                "brightness_score": brightness,
                "quality_score": quality,
                "is_duplicate": duplicate_flag,
                "is_blurry": blurry_flag,
                "is_selected": is_selected,
                "caption": caption,
                "taken_at": taken_at,
                "phash": phash,
                "dominant_colors": dominant_colors,
                "has_faces": len(face_boxes) > 0,
                "face_boxes": face_boxes,
                "created_at": now,
            }
        )

    avg_quality = round(sum(quality_scores) / len(quality_scores), 1) if quality_scores else 0.0
    best_selected = sum(1 for p in processed_photos if p["is_selected"])

    ai_summary = {
        "images_uploaded": len(processed_photos),
        "duplicates_removed": duplicates_removed,
        "blurred_removed": blurred_removed,
        "best_photos_selected": best_selected,
        "average_quality": avg_quality,
    }

    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO AIResults (
                id, project_id, job_type, images_uploaded, duplicates_removed,
                blurred_removed, best_photos_selected, average_quality, status, details_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                str(uuid.uuid4()),
                project_id,
                "photo_ingestion",
                ai_summary["images_uploaded"],
                ai_summary["duplicates_removed"],
                ai_summary["blurred_removed"],
                ai_summary["best_photos_selected"],
                ai_summary["average_quality"],
                "completed",
                json.dumps({"errors": errors}),
                utc_now_iso(),
            ),
        )

    log_event(
        "INFO",
        "image_processor",
        f"Processed {len(processed_photos)} photos for project {project_id}",
        ai_summary,
    )

    return {"photos": processed_photos, "ai_summary": ai_summary, "errors": errors}
