"""AI Auto Layout engine for Travel PhotoBooks."""

from __future__ import annotations

import copy
import uuid
from typing import Any

import imagehash


def _hex_luminance(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    if len(h) != 6:
        return 128.0
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.299 * r + 0.587 * g + 0.114 * b


def _is_too_similar(phash_a: str, used_phashes: list[str], min_distance: int = 8) -> bool:
    if not phash_a or not used_phashes:
        return False
    try:
        ha = imagehash.hex_to_hash(phash_a)
        for existing in used_phashes:
            if (ha - imagehash.hex_to_hash(existing)) < min_distance:
                return True
    except Exception:
        return False
    return False


def _pick_photo_for_slot(
    slot_orientation: str,
    candidates: list[dict[str, Any]],
    used_ids: set[str],
    used_phashes: list[str],
    prefer_bright: bool,
) -> dict[str, Any] | None:
    """Pick the best unused photo matching slot orientation, color balance, and diversity."""
    unused = [p for p in candidates if p["id"] not in used_ids]
    if not unused:
        return None

    # 1. Exact orientation match first, avoiding visually similar pHashes
    oriented = [p for p in unused if p["orientation"] == slot_orientation]
    diverse_oriented = [p for p in oriented if not _is_too_similar(p.get("phash", ""), used_phashes)]
    pool = diverse_oriented or oriented or unused

    # 2. Balance brightness/colors across adjacent slots
    def score(photo: dict[str, Any]) -> float:
        q = float(photo.get("quality_score", 50.0))
        colors = photo.get("dominant_colors") or []
        lum = _hex_luminance(colors[0]) if colors else float(photo.get("brightness_score", 128.0))
        balance_bonus = 6.0 if ((lum > 128.0) == prefer_bright) else 0.0
        orientation_bonus = 15.0 if photo["orientation"] == slot_orientation else 0.0
        return q + balance_bonus + orientation_bonus

    chosen = max(pool, key=score)
    used_ids.add(chosen["id"])
    if chosen.get("phash"):
        used_phashes.append(chosen["phash"])
    return chosen


def _compute_safe_crop_offsets(photo: dict[str, Any]) -> tuple[float, float]:
    """Keep faces centered so slots never crop faces aggressively."""
    boxes = photo.get("face_boxes") or []
    if not boxes:
        return 0.5, 0.5
    avg_x = sum(b["x"] + b["w"] / 2.0 for b in boxes) / len(boxes)
    avg_y = sum(b["y"] + b["h"] / 2.0 for b in boxes) / len(boxes)
    return round(max(0.15, min(0.85, avg_x)), 3), round(max(0.15, min(0.85, avg_y)), 3)


def generate_book_layout(
    project: dict[str, Any],
    template: dict[str, Any],
    photos: list[dict[str, Any]],
    story: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    """Generate complete book pages from template and curated photos."""
    # Prefer selected photos; if none, fall back to all non-corrupt photos
    selected = [p for p in photos if p.get("is_selected")]
    if not selected:
        selected = list(photos)

    # Sort chronologically by taken_at (EXIF) or created_at (upload order)
    chronological = sorted(
        selected,
        key=lambda p: (p.get("taken_at") or p.get("created_at") or ""),
    )

    used_ids: set[str] = set()
    used_phashes: list[str] = []
    pages: list[dict[str, Any]] = []

    template_pages = template.get("pages", [])
    for page_idx, tpl_page in enumerate(template_pages):
        page = copy.deepcopy(tpl_page)
        page["id"] = str(uuid.uuid4())
        page["pageNumber"] = page_idx + 1

        # Fill text areas with project/story info
        for ta in page.get("textAreas", []):
            ta_id = ta.get("id", "")
            if ta_id == "cover-title":
                ta["text"] = (story or {}).get("trip_title") or project.get("trip_name") or project.get("name")
            elif ta_id == "cover-sub":
                ta["text"] = f"{project.get('destination', '')} • {project.get('start_date', '')} – {project.get('end_date', '')}"
            elif ta_id == "intro-body" and story:
                ta["text"] = story.get("introduction", ta["text"])
            elif ta_id == "map-heading":
                ta["text"] = f"Destination: {project.get('destination', 'Travel Map')}"
            elif ta_id.startswith("tl-day-") and story:
                highlights = story.get("daily_highlights") or []
                day_idx = int(ta_id.split("-")[-1]) - 1
                if 0 <= day_idx < len(highlights):
                    h = highlights[day_idx]
                    ta["text"] = f"{h.get('day', '')} — {h.get('title', '')}\n\n{h.get('summary', '')}"
            elif ta_id == "end-fav-body" and story:
                ta["text"] = story.get("favorite_moment", ta["text"])
            elif ta_id == "end-closing-body" and story:
                ta["text"] = story.get("ending", ta["text"])

        # Update map placeholder label with actual destination
        for dec in page.get("decorations", []):
            if dec.get("type") == "map_placeholder":
                dec["label"] = project.get("destination", dec.get("label", "Destination"))

        # Populate photo slots with orientation, color balance, and face-safe framing
        for slot_idx, slot in enumerate(page.get("photoSlots", [])):
            prefer_bright = (slot_idx + page_idx) % 2 == 0
            picked = _pick_photo_for_slot(
                slot.get("orientation", "landscape"),
                chronological,
                used_ids,
                used_phashes,
                prefer_bright,
            )
            if picked:
                cx, cy = _compute_safe_crop_offsets(picked)
                slot["photoId"] = picked["id"]
                slot["photoUrl"] = picked["file_path"]
                slot["caption"] = picked.get("caption", "")
                slot["cropX"] = cx
                slot["cropY"] = cy
                slot["scale"] = 1.0
            else:
                slot["photoId"] = None
                slot["photoUrl"] = None

        pages.append(page)

    # If user uploaded many photos, append extra gallery spreads before the ending page
    remaining = [p for p in chronological if p["id"] not in used_ids]
    if remaining and len(pages) >= 2:
        ending_page = pages.pop()
        spread_num = 1
        while remaining:
            batch = remaining[:3]
            remaining = remaining[3:]
            extra_page = {
                "id": str(uuid.uuid4()),
                "pageNumber": len(pages) + 1,
                "type": "gallery",
                "title": f"Extra Memories {spread_num}",
                "background": template.get("backgroundColor", "#FFFFFF"),
                "photoSlots": [],
                "textAreas": [
                    {
                        "id": f"extra-cap-{spread_num}",
                        "x": 56,
                        "y": 40,
                        "width": 688,
                        "height": 28,
                        "text": f"{project.get('destination', 'Travel')} Highlights — Part {spread_num}",
                        "fontSize": 16,
                        "fontWeight": "bold",
                        "color": template.get("textColor", "#0F172A"),
                        "align": "left",
                    }
                ],
                "decorations": [],
            }
            coords = [
                (56, 84, 334, 210),
                (410, 84, 334, 210),
                (56, 314, 688, 220),
            ]
            for i, photo in enumerate(batch):
                x, y, w, h = coords[i]
                cx, cy = _compute_safe_crop_offsets(photo)
                used_ids.add(photo["id"])
                extra_page["photoSlots"].append(
                    {
                        "id": f"extra-slot-{spread_num}-{i}",
                        "x": x,
                        "y": y,
                        "width": w,
                        "height": h,
                        "rotation": 0,
                        "orientation": photo["orientation"],
                        "photoId": photo["id"],
                        "photoUrl": photo["file_path"],
                        "caption": photo.get("caption", ""),
                        "cropX": cx,
                        "cropY": cy,
                        "scale": 1.0,
                    }
                )
            pages.append(extra_page)
            spread_num += 1

        ending_page["pageNumber"] = len(pages) + 1
        pages.append(ending_page)

    return pages
