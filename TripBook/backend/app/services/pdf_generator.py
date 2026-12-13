"""Print-ready PDF generation using ReportLab."""

from __future__ import annotations

import io
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps
from reportlab.lib import colors
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfgen import canvas

from ..config import settings


MM_TO_PT = 72.0 / 25.4
DESIGN_WIDTH = 800.0
DESIGN_HEIGHT = 600.0

PAGE_SIZES_MM: dict[str, tuple[float, float]] = {
    "A4": (210.0, 297.0),
    "Square": (210.0, 210.0),
    "Landscape": (297.0, 210.0),
    "Portrait": (200.0, 260.0),
    "Hardcover": (220.0, 280.0),
}


def _hex_to_color(hex_str: str) -> colors.Color:
    try:
        return colors.HexColor(hex_str)
    except Exception:
        return colors.HexColor("#FFFFFF")


def _resolve_local_image(photo_url: str) -> Path | None:
    if not photo_url:
        return None
    clean = photo_url.lstrip("/")
    if clean.startswith("uploads/"):
        return settings.uploads_dir / clean[len("uploads/"):]
    if clean.startswith("assets/"):
        return settings.assets_dir / clean[len("assets/"):]
    candidate = settings.uploads_dir.parent / clean
    return candidate if candidate.exists() else None


def _prepare_print_image(
    img_path: Path,
    slot_width_pt: float,
    slot_height_pt: float,
    dpi: int,
    crop_x: float = 0.5,
    crop_y: float = 0.5,
) -> ImageReader | None:
    """Crop image to slot aspect ratio around face-safe center and compress at target DPI."""
    if not img_path.exists():
        return None
    try:
        with Image.open(img_path) as opened:
            img = ImageOps.exif_transpose(opened).convert("RGB")
    except Exception:
        return None

    target_aspect = slot_width_pt / max(slot_height_pt, 1.0)
    src_w, src_h = img.size
    src_aspect = src_w / max(src_h, 1.0)

    if src_aspect > target_aspect:
        new_w = int(src_h * target_aspect)
        max_left = max(0, src_w - new_w)
        left = int(max(0, min(max_left, crop_x * src_w - new_w / 2.0)))
        img = img.crop((left, 0, left + new_w, src_h))
    elif src_aspect < target_aspect:
        new_h = int(src_w / target_aspect)
        max_top = max(0, src_h - new_h)
        top = int(max(0, min(max_top, crop_y * src_h - new_h / 2.0)))
        img = img.crop((0, top, src_w, top + new_h))

    # Downscale only if source exceeds target DPI pixels (never upscale blurry)
    target_px_w = max(1, int((slot_width_pt / 72.0) * dpi))
    target_px_h = max(1, int((slot_height_pt / 72.0) * dpi))
    if img.width > target_px_w and img.height > target_px_h:
        img.thumbnail((target_px_w, target_px_h), Image.Resampling.LANCZOS)

    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92, optimize=True)
    buf.seek(0)
    return ImageReader(buf)


def generate_book_pdf(
    book_id: str,
    title: str,
    page_size: str,
    pages: list[dict[str, Any]],
    dpi: int = 300,
) -> Path:
    """Render all book pages to a print-ready PDF file."""
    w_mm, h_mm = PAGE_SIZES_MM.get(page_size, PAGE_SIZES_MM["Hardcover"])
    page_w = w_mm * MM_TO_PT
    page_h = h_mm * MM_TO_PT

    output_path = settings.generated_books_dir / f"{book_id}.pdf"
    output_path.parent.mkdir(parents=True, exist_ok=True)

    c = canvas.Canvas(str(output_path), pagesize=(page_w, page_h))
    c.setTitle(title)
    c.setAuthor("MemoryBook AI")

    scale_x = page_w / DESIGN_WIDTH
    scale_y = page_h / DESIGN_HEIGHT
    # Uniform content scale centered on page to preserve proportions across A4/Square/Hardcover
    scale = min(scale_x, scale_y)
    offset_x = (page_w - DESIGN_WIDTH * scale) / 2.0
    offset_y = (page_h - DESIGN_HEIGHT * scale) / 2.0

    for page in pages:
        bg_hex = page.get("background", "#FFFFFF")
        c.setFillColor(_hex_to_color(bg_hex))
        c.rect(0, 0, page_w, page_h, stroke=0, fill=1)

        # Decorations
        for dec in page.get("decorations", []):
            dx = offset_x + dec.get("x", 0) * scale
            dw = dec.get("width", 0) * scale
            dh = dec.get("height", 0) * scale
            dy = offset_y + (DESIGN_HEIGHT - dec.get("y", 0) - dec.get("height", 0)) * scale
            col = _hex_to_color(dec.get("color", "#2563EB"))

            dtype = dec.get("type")
            if dtype in ("bar", "line"):
                c.setFillColor(col)
                c.rect(dx, dy, dw, max(dh, 1.0), stroke=0, fill=1)
            elif dtype == "frame":
                c.setStrokeColor(col)
                c.setLineWidth(1.0)
                c.rect(dx, dy, dw, dh, stroke=1, fill=0)
            elif dtype == "map_placeholder":
                c.setFillColor(colors.HexColor("#EFF6FF"))
                c.setStrokeColor(col)
                c.setLineWidth(1.2)
                c.roundRect(dx, dy, dw, dh, 8, stroke=1, fill=1)
                c.setFillColor(col)
                c.setFont("Helvetica-Bold", max(10, 14 * scale))
                c.drawCentredString(dx + dw / 2.0, dy + dh / 2.0, f"Map: {dec.get('label', 'Destination')}")

        # Photo slots
        for slot in page.get("photoSlots", []):
            sx = offset_x + slot.get("x", 0) * scale
            sw = slot.get("width", 100) * scale
            sh = slot.get("height", 100) * scale
            sy = offset_y + (DESIGN_HEIGHT - slot.get("y", 0) - slot.get("height", 0)) * scale

            photo_url = slot.get("photoUrl")
            img_path = _resolve_local_image(photo_url) if photo_url else None
            reader = (
                _prepare_print_image(
                    img_path,
                    sw,
                    sh,
                    dpi=dpi,
                    crop_x=float(slot.get("cropX", 0.5)),
                    crop_y=float(slot.get("cropY", 0.5)),
                )
                if img_path
                else None
            )

            c.saveState()
            rot = float(slot.get("rotation", 0) or 0)
            if rot != 0:
                cx = sx + sw / 2.0
                cy = sy + sh / 2.0
                c.translate(cx, cy)
                c.rotate(-rot)
                c.translate(-cx, -cy)

            if reader is not None:
                c.drawImage(reader, sx, sy, width=sw, height=sh, preserveAspectRatio=False, mask="auto")
            else:
                c.setFillColor(colors.HexColor("#E2E8F0"))
                c.rect(sx, sy, sw, sh, stroke=0, fill=1)

            c.restoreState()

        # Text areas
        for ta in page.get("textAreas", []):
            tx = offset_x + ta.get("x", 0) * scale
            tw = ta.get("width", 200) * scale
            th = ta.get("height", 40) * scale
            ty_top = offset_y + (DESIGN_HEIGHT - ta.get("y", 0)) * scale

            font_size = max(7.0, float(ta.get("fontSize", 12)) * scale)
            font_name = "Helvetica-Bold" if ta.get("fontWeight") == "bold" else "Helvetica"
            c.setFont(font_name, font_size)
            c.setFillColor(_hex_to_color(ta.get("color", "#0F172A")))

            text = str(ta.get("text", ""))
            align = ta.get("align", "left")
            leading = font_size * 1.32

            lines: list[str] = []
            for para in text.split("\n"):
                wrapped = simpleSplit(para, font_name, font_size, tw)
                lines.extend(wrapped if wrapped else [""])

            cur_y = ty_top - font_size
            min_y = ty_top - th
            for line in lines:
                if cur_y < min_y:
                    break
                if align == "center":
                    c.drawCentredString(tx + tw / 2.0, cur_y, line)
                elif align == "right":
                    c.drawRightString(tx + tw, cur_y, line)
                else:
                    c.drawString(tx, cur_y, line)
                cur_y -= leading

        # Page footer number
        c.setFont("Helvetica", 8)
        c.setFillColor(colors.HexColor("#94A3B8"))
        c.drawRightString(page_w - 24, 18, f"MemoryBook AI • Page {page.get('pageNumber', '')}")
        c.showPage()

    c.save()
    return output_path
