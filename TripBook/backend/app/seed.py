"""Seed sample travel photos, example projects, and a demo book on first run."""

from __future__ import annotations

import json
import uuid
from pathlib import Path
from PIL import Image, ImageDraw

from .config import settings
from .db import db_session, utc_now_iso
from .services.blur_detector import calculate_sharpness
from .services.duplicate_detector import compute_phash
from .services.layout_engine import generate_book_layout
from .services.metadata import analyze_brightness_and_colors, build_metadata_json, detect_orientation
from .services.ai_provider import OllamaProvider
from .services.template_loader import get_template_by_id, load_all_templates
from .services.thumbnail_generator import create_thumbnail


def _generate_artistic_photo(path: Path, width: int, height: int, palette: tuple[tuple[int, int, int], tuple[int, int, int], tuple[int, int, int]], label: str) -> None:
    """Create a crisp gradient + geometric landscape/portrait travel placeholder image."""
    img = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(img)
    top_col, mid_col, bot_col = palette

    for y in range(height):
        t = y / max(height - 1, 1)
        if t < 0.55:
            k = t / 0.55
            c = tuple(int(top_col[i] * (1 - k) + mid_col[i] * k) for i in range(3))
        else:
            k = (t - 0.55) / 0.45
            c = tuple(int(mid_col[i] * (1 - k) + bot_col[i] * k) for i in range(3))
        draw.line([(0, y), (width, y)], fill=c)

    # Sun / moon circle
    sun_r = min(width, height) // 8
    cx, cy = int(width * 0.72), int(height * 0.28)
    draw.ellipse([(cx - sun_r, cy - sun_r), (cx + sun_r, cy + sun_r)], fill=(255, 245, 220))

    # Mountain / skyline silhouettes for crisp Laplacian edges
    horizon = int(height * 0.62)
    draw.polygon(
        [(0, height), (0, horizon + 40), (int(width * 0.28), horizon - 70), (int(width * 0.55), horizon + 20), (int(width * 0.82), horizon - 50), (width, horizon + 30), (width, height)],
        fill=bot_col,
    )
    draw.rectangle([(36, height - 72), (width - 36, height - 28)], fill=(15, 23, 42))
    draw.text((52, height - 58), label, fill=(248, 250, 252))

    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, format="JPEG", quality=92)


def seed_demo_data() -> None:
    """Populate templates, sample images, and two example projects if database is empty."""
    load_all_templates()

    with db_session() as conn:
        count = conn.execute("SELECT COUNT(*) AS cnt FROM Projects").fetchone()["cnt"]
        if count > 0:
            return

    sample_specs = [
        ("kyoto-bamboo.jpg", 1200, 800, ((30, 64, 175), (251, 146, 60), (20, 83, 45)), "Kyoto Morning Mist", "landscape", "Walking through Kyoto's peaceful bamboo groves."),
        ("fushimi-torii.jpg", 800, 1100, ((185, 28, 28), (245, 158, 11), (30, 41, 59)), "Fushimi Inari Gates", "portrait", "Crimson torii gates winding up the quiet mountain."),
        ("arashiyama-river.jpg", 1200, 800, ((14, 165, 233), (125, 211, 252), (15, 118, 110)), "Arashiyama River", "landscape", "Afternoon reflections along the Katsura river."),
        ("gion-lanterns.jpg", 800, 1100, ((88, 28, 135), (236, 72, 153), (17, 24, 39)), "Gion Twilight", "portrait", "Warm paper lanterns glowing in historic Gion."),
        ("tokyo-skyline.jpg", 1200, 800, ((37, 99, 235), (124, 58, 237), (15, 23, 42)), "Tokyo Dusk", "landscape", "City lights awakening across the Tokyo skyline."),
        ("nara-park.jpg", 1200, 800, ((22, 163, 74), (250, 204, 21), (20, 83, 45)), "Nara Golden Hour", "landscape", "Sunlight filtering through ancient temple cedars."),
    ]

    for fname, w, h, pal, label, _, _ in sample_specs:
        sample_file = settings.assets_dir / "sample_photos" / fname
        if not sample_file.exists():
            _generate_artistic_photo(sample_file, w, h, pal, label)

    now = utc_now_iso()
    kyoto_id = "demo-kyoto-2026"
    santorini_id = "demo-italy-2026"

    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO Projects (id, user_id, name, trip_name, destination, start_date, end_date, travel_type, template_id, page_size, status, cover_image, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                kyoto_id,
                "local-user",
                "Autumn in Kyoto",
                "Kyoto & Tokyo Autumn Escape",
                "Japan",
                "2026-10-12",
                "2026-10-19",
                "Couple",
                "japan",
                "Hardcover",
                "ready",
                f"/uploads/{kyoto_id}/thumbs/kyoto-1.jpg",
                now,
                now,
            ),
        )
        conn.execute(
            """
            INSERT INTO Projects (id, user_id, name, trip_name, destination, start_date, end_date, travel_type, template_id, page_size, status, cover_image, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                santorini_id,
                "local-user",
                "Amalfi Summer",
                "Italian Coastline Roadtrip",
                "Italy",
                "2026-07-04",
                "2026-07-11",
                "Friends",
                "italy",
                "Landscape",
                "draft",
                None,
                now,
                now,
            ),
        )

    proj_upload = settings.uploads_dir / kyoto_id
    proj_thumb = proj_upload / "thumbs"
    proj_upload.mkdir(parents=True, exist_ok=True)
    proj_thumb.mkdir(parents=True, exist_ok=True)

    seeded_photos: list[dict] = []
    for idx, (fname, w, h, pal, label, orientation, caption) in enumerate(sample_specs, start=1):
        pid = f"kyoto-{idx}"
        dest_img = proj_upload / f"{pid}.jpg"
        dest_thumb = proj_thumb / f"{pid}.jpg"
        src_img = settings.assets_dir / "sample_photos" / fname
        dest_img.write_bytes(src_img.read_bytes())

        with Image.open(dest_img) as img:
            sharpness = calculate_sharpness(img)
            brightness, colors = analyze_brightness_and_colors(img)
            phash = compute_phash(img)
            create_thumbnail(img, dest_thumb, settings.thumbnail_size)

        rel_file = f"/uploads/{kyoto_id}/{pid}.jpg"
        rel_thumb = f"/uploads/{kyoto_id}/thumbs/{pid}.jpg"
        meta = build_metadata_json(
            original_filename=fname,
            width=w,
            height=h,
            orientation=orientation,
            sharpness_score=sharpness,
            brightness_score=brightness,
            quality_score=91.5,
            phash=phash,
            dominant_colors=colors,
            face_boxes=[],
            exif={},
            taken_at=f"2026-10-1{idx}T09:30:00",
        )
        photo_row = {
            "id": pid,
            "project_id": kyoto_id,
            "filename": f"{pid}.jpg",
            "original_filename": fname,
            "file_path": rel_file,
            "thumbnail_path": rel_thumb,
            "width": w,
            "height": h,
            "orientation": orientation,
            "sharpness_score": sharpness,
            "brightness_score": brightness,
            "quality_score": 91.5,
            "is_duplicate": False,
            "is_blurry": False,
            "is_selected": True,
            "caption": caption,
            "taken_at": f"2026-10-1{idx}T09:30:00",
            "phash": phash,
            "dominant_colors": colors,
            "has_faces": False,
            "face_boxes": [],
            "created_at": now,
        }
        seeded_photos.append(photo_row)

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
                    pid,
                    kyoto_id,
                    f"{pid}.jpg",
                    fname,
                    rel_file,
                    rel_thumb,
                    w,
                    h,
                    orientation,
                    sharpness,
                    brightness,
                    91.5,
                    0,
                    0,
                    1,
                    caption,
                    f"2026-10-1{idx}T09:30:00",
                    phash,
                    json.dumps(colors),
                    0,
                    "[]",
                    json.dumps(meta),
                    now,
                ),
            )

    story = OllamaProvider._fallback_story(
        {
            "destination": "Japan",
            "trip_name": "Kyoto & Tokyo Autumn Escape",
            "travel_type": "Couple",
        }
    )
    tpl = get_template_by_id("japan")
    if tpl:
        pages = generate_book_layout(
            {
                "id": kyoto_id,
                "name": "Autumn in Kyoto",
                "trip_name": "Kyoto & Tokyo Autumn Escape",
                "destination": "Japan",
                "start_date": "2026-10-12",
                "end_date": "2026-10-19",
            },
            tpl,
            seeded_photos,
            story,
        )
        book_id = "demo-book-kyoto"
        with db_session() as conn:
            conn.execute(
                """
                INSERT INTO Books (id, project_id, title, template_id, page_size, story_json, pdf_path, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (book_id, kyoto_id, "Kyoto & Tokyo Autumn Escape", "japan", "Hardcover", json.dumps(story), None, now, now),
            )
            for p in pages:
                conn.execute(
                    """
                    INSERT INTO Pages (id, book_id, page_number, page_type, title, layout_json, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (p["id"], book_id, p["pageNumber"], p["type"], p["title"], json.dumps(p), now, now),
                )
            conn.execute(
                """
                INSERT INTO AIResults (id, project_id, job_type, images_uploaded, duplicates_removed, blurred_removed, best_photos_selected, average_quality, status, details_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (str(uuid.uuid4()), kyoto_id, "photo_ingestion", 6, 0, 0, 6, 91.5, "completed", "{}", now),
            )
            conn.execute(
                """
                INSERT INTO Orders (id, book_id, user_id, format, quantity, amount_usd, status, provider, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                ("demo-order-1", book_id, "local-user", "Hardcover Classic", 1, 49.0, "preview_ready", "local_mvp", now),
            )
