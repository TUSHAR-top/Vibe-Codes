"""FastAPI entrypoint for MemoryBook AI."""

from __future__ import annotations

import json
import shutil
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .config import settings
from .db import db_session, init_db, log_event, utc_now_iso
from .models import (
    BookUpdateRequest,
    GenerateLayoutRequest,
    GeneratePdfRequest,
    GenerateStoryRequest,
    OrderCreateRequest,
    ProjectCreate,
)
from .seed import seed_demo_data
from .services.image_processor import process_uploaded_files
from .services.layout_engine import generate_book_layout
from .services.pdf_generator import generate_book_pdf
from .services.story_generator import generate_travel_story
from .services.template_loader import get_template_by_id, load_all_templates


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    seed_demo_data()
    log_event("INFO", "server", "MemoryBook AI backend started")
    yield


app = FastAPI(
    title="MemoryBook AI API",
    description="AI-Powered Travel PhotoBook SaaS Backend",
    version="1.0.0",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(settings.uploads_dir)), name="uploads")
app.mount("/generated_books", StaticFiles(directory=str(settings.generated_books_dir)), name="generated_books")
app.mount("/assets", StaticFiles(directory=str(settings.assets_dir)), name="assets")


def _row_to_photo(row: Any) -> dict[str, Any]:
    return {
        "id": row["id"],
        "project_id": row["project_id"],
        "filename": row["filename"],
        "original_filename": row["original_filename"],
        "file_path": row["file_path"],
        "thumbnail_path": row["thumbnail_path"],
        "width": row["width"],
        "height": row["height"],
        "orientation": row["orientation"],
        "sharpness_score": row["sharpness_score"],
        "brightness_score": row["brightness_score"],
        "quality_score": row["quality_score"],
        "is_duplicate": bool(row["is_duplicate"]),
        "is_blurry": bool(row["is_blurry"]),
        "is_selected": bool(row["is_selected"]),
        "caption": row["caption"],
        "taken_at": row["taken_at"],
        "phash": row["phash"],
        "dominant_colors": json.loads(row["dominant_colors"] or "[]"),
        "has_faces": bool(row["has_faces"]),
        "face_boxes": json.loads(row["face_boxes"] or "[]"),
        "created_at": row["created_at"],
    }


def _fetch_book_full(book_id: str) -> dict[str, Any] | None:
    with db_session() as conn:
        book_row = conn.execute("SELECT * FROM Books WHERE id = ?", (book_id,)).fetchone()
        if not book_row:
            return None
        page_rows = conn.execute(
            "SELECT * FROM Pages WHERE book_id = ? ORDER BY page_number ASC",
            (book_id,),
        ).fetchall()

    pages = [json.loads(r["layout_json"]) for r in page_rows]
    return {
        "id": book_row["id"],
        "project_id": book_row["project_id"],
        "title": book_row["title"],
        "template_id": book_row["template_id"],
        "page_size": book_row["page_size"],
        "story": json.loads(book_row["story_json"]) if book_row["story_json"] else None,
        "pdf_path": book_row["pdf_path"],
        "pages": pages,
        "created_at": book_row["created_at"],
        "updated_at": book_row["updated_at"],
    }


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.get("/templates")
def list_templates() -> list[dict[str, Any]]:
    return load_all_templates()


@app.post("/projects")
def create_project(payload: ProjectCreate) -> dict[str, Any]:
    project_id = str(uuid.uuid4())
    now = utc_now_iso()
    with db_session() as conn:
        conn.execute(
            """
            INSERT INTO Projects (
                id, user_id, name, trip_name, destination, start_date, end_date,
                travel_type, template_id, page_size, status, cover_image, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                project_id,
                "local-user",
                payload.name,
                payload.trip_name,
                payload.destination,
                payload.start_date,
                payload.end_date,
                payload.travel_type,
                payload.template_id,
                payload.page_size,
                "draft",
                None,
                now,
                now,
            ),
        )
    log_event("INFO", "projects", f"Created project '{payload.name}'", {"project_id": project_id})
    return {
        "id": project_id,
        "name": payload.name,
        "trip_name": payload.trip_name,
        "destination": payload.destination,
        "start_date": payload.start_date,
        "end_date": payload.end_date,
        "travel_type": payload.travel_type,
        "template_id": payload.template_id,
        "page_size": payload.page_size,
        "status": "draft",
        "cover_image": None,
        "photo_count": 0,
        "created_at": now,
        "updated_at": now,
    }


@app.get("/projects")
def list_projects() -> list[dict[str, Any]]:
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT p.*, COUNT(ph.id) AS photo_count
            FROM Projects p
            LEFT JOIN Photos ph ON ph.project_id = p.id
            GROUP BY p.id
            ORDER BY p.updated_at DESC
            """
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/projects/{project_id}")
def get_project(project_id: str) -> dict[str, Any]:
    with db_session() as conn:
        row = conn.execute(
            """
            SELECT p.*, COUNT(ph.id) AS photo_count
            FROM Projects p
            LEFT JOIN Photos ph ON ph.project_id = p.id
            WHERE p.id = ?
            GROUP BY p.id
            """,
            (project_id,),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Project not found")
        ai_row = conn.execute(
            "SELECT * FROM AIResults WHERE project_id = ? ORDER BY created_at DESC LIMIT 1",
            (project_id,),
        ).fetchone()
        book_row = conn.execute(
            "SELECT id FROM Books WHERE project_id = ? ORDER BY updated_at DESC LIMIT 1",
            (project_id,),
        ).fetchone()

    result = dict(row)
    result["latest_ai_result"] = dict(ai_row) if ai_row else None
    result["book_id"] = book_row["id"] if book_row else None
    return result


@app.delete("/projects/{project_id}")
def delete_project(project_id: str) -> dict[str, str]:
    with db_session() as conn:
        row = conn.execute("SELECT id FROM Projects WHERE id = ?", (project_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Project not found")
        conn.execute("DELETE FROM Projects WHERE id = ?", (project_id,))

    upload_dir = settings.uploads_dir / project_id
    if upload_dir.exists():
        shutil.rmtree(upload_dir, ignore_errors=True)
    log_event("INFO", "projects", f"Deleted project {project_id}")
    return {"status": "deleted", "id": project_id}


@app.get("/projects/{project_id}/photos")
def list_project_photos(project_id: str) -> list[dict[str, Any]]:
    with db_session() as conn:
        rows = conn.execute(
            "SELECT * FROM Photos WHERE project_id = ? ORDER BY COALESCE(taken_at, created_at) ASC",
            (project_id,),
        ).fetchall()
    return [_row_to_photo(r) for r in rows]


@app.delete("/photos/{photo_id}")
def delete_photo(photo_id: str) -> dict[str, str]:
    with db_session() as conn:
        row = conn.execute("SELECT id, project_id, filename FROM Photos WHERE id = ?", (photo_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Photo not found")
        conn.execute("DELETE FROM Photos WHERE id = ?", (photo_id,))

    img_path = settings.uploads_dir / row["project_id"] / row["filename"]
    thumb_path = settings.uploads_dir / row["project_id"] / "thumbs" / f"{photo_id}.jpg"
    img_path.unlink(missing_ok=True)
    thumb_path.unlink(missing_ok=True)
    return {"status": "deleted", "id": photo_id}


@app.post("/upload")
async def upload_photos(
    project_id: str = Form(...),
    files: list[UploadFile] = File(...),
) -> dict[str, Any]:
    with db_session() as conn:
        proj = conn.execute("SELECT * FROM Projects WHERE id = ?", (project_id,)).fetchone()
        if not proj:
            raise HTTPException(status_code=404, detail="Project not found")

    file_tuples: list[tuple[str, bytes]] = []
    for f in files:
        content = await f.read()
        file_tuples.append((f.filename or "photo.jpg", content))

    return await process_uploaded_files(project_id, proj["destination"], file_tuples)


@app.post("/generate-story")
async def generate_story_endpoint(payload: GenerateStoryRequest) -> dict[str, Any]:
    with db_session() as conn:
        proj_row = conn.execute("SELECT * FROM Projects WHERE id = ?", (payload.project_id,)).fetchone()
        if not proj_row:
            raise HTTPException(status_code=404, detail="Project not found")
        photo_rows = conn.execute(
            "SELECT * FROM Photos WHERE project_id = ? AND is_selected = 1",
            (payload.project_id,),
        ).fetchall()

    project = dict(proj_row)
    photos = [_row_to_photo(r) for r in photo_rows]
    story = await generate_travel_story(project, photos)

    if payload.book_id:
        with db_session() as conn:
            conn.execute(
                "UPDATE Books SET story_json = ?, updated_at = ? WHERE id = ?",
                (json.dumps(story), utc_now_iso(), payload.book_id),
            )

    log_event("INFO", "story_generator", f"Generated travel story for project {payload.project_id}")
    return {"project_id": payload.project_id, "story": story}


@app.post("/generate-layout")
async def generate_layout_endpoint(payload: GenerateLayoutRequest) -> dict[str, Any]:
    with db_session() as conn:
        proj_row = conn.execute("SELECT * FROM Projects WHERE id = ?", (payload.project_id,)).fetchone()
        if not proj_row:
            raise HTTPException(status_code=404, detail="Project not found")
        photo_rows = conn.execute(
            "SELECT * FROM Photos WHERE project_id = ?",
            (payload.project_id,),
        ).fetchall()
        existing_book = conn.execute(
            "SELECT * FROM Books WHERE project_id = ? ORDER BY updated_at DESC LIMIT 1",
            (payload.project_id,),
        ).fetchone()

    project = dict(proj_row)
    template_id = payload.template_id or project["template_id"]
    page_size = payload.page_size or project["page_size"]
    template = get_template_by_id(template_id)
    if not template:
        raise HTTPException(status_code=404, detail=f"Template '{template_id}' not found")

    photos = [_row_to_photo(r) for r in photo_rows]
    story = (
        json.loads(existing_book["story_json"])
        if existing_book and existing_book["story_json"]
        else await generate_travel_story(project, photos)
    )
    pages = generate_book_layout(project, template, photos, story)

    now = utc_now_iso()
    book_id = existing_book["id"] if existing_book else str(uuid.uuid4())
    title = story.get("trip_title") or project["trip_name"]

    with db_session() as conn:
        if existing_book:
            conn.execute(
                "UPDATE Books SET title = ?, template_id = ?, page_size = ?, story_json = ?, updated_at = ? WHERE id = ?",
                (title, template_id, page_size, json.dumps(story), now, book_id),
            )
            conn.execute("DELETE FROM Pages WHERE book_id = ?", (book_id,))
        else:
            conn.execute(
                """
                INSERT INTO Books (id, project_id, title, template_id, page_size, story_json, pdf_path, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (book_id, project["id"], title, template_id, page_size, json.dumps(story), None, now, now),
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
            "UPDATE Projects SET template_id = ?, page_size = ?, status = 'ready', updated_at = ? WHERE id = ?",
            (template_id, page_size, now, project["id"]),
        )

    log_event("INFO", "layout_engine", f"Generated {len(pages)}-page layout for book {book_id}")
    return _fetch_book_full(book_id)  # type: ignore[return-value]


@app.get("/books")
def list_books() -> list[dict[str, Any]]:
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT b.*, p.destination, p.cover_image, COUNT(pg.id) AS page_count
            FROM Books b
            JOIN Projects p ON p.id = b.project_id
            LEFT JOIN Pages pg ON pg.book_id = b.id
            GROUP BY b.id
            ORDER BY b.updated_at DESC
            """
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/books/{book_id}")
def get_book(book_id: str) -> dict[str, Any]:
    book = _fetch_book_full(book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book


@app.put("/books/{book_id}")
def update_book(book_id: str, payload: BookUpdateRequest) -> dict[str, Any]:
    with db_session() as conn:
        book = conn.execute("SELECT * FROM Books WHERE id = ?", (book_id,)).fetchone()
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")

        now = utc_now_iso()
        if payload.title is not None:
            conn.execute("UPDATE Books SET title = ?, updated_at = ? WHERE id = ?", (payload.title, now, book_id))
        if payload.story is not None:
            conn.execute(
                "UPDATE Books SET story_json = ?, updated_at = ? WHERE id = ?",
                (json.dumps(payload.story), now, book_id),
            )
        if payload.pages is not None:
            conn.execute("DELETE FROM Pages WHERE book_id = ?", (book_id,))
            for idx, p in enumerate(payload.pages, start=1):
                p["pageNumber"] = idx
                conn.execute(
                    """
                    INSERT INTO Pages (id, book_id, page_number, page_type, title, layout_json, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        p.get("id") or str(uuid.uuid4()),
                        book_id,
                        idx,
                        p.get("type", "gallery"),
                        p.get("title", f"Page {idx}"),
                        json.dumps(p),
                        now,
                        now,
                    ),
                )
            conn.execute("UPDATE Books SET updated_at = ? WHERE id = ?", (now, book_id))

    return _fetch_book_full(book_id)  # type: ignore[return-value]


@app.post("/generate-pdf")
def generate_pdf_endpoint(payload: GeneratePdfRequest) -> dict[str, str]:
    book = _fetch_book_full(payload.book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    pdf_path = generate_book_pdf(
        book_id=book["id"],
        title=book["title"],
        page_size=book["page_size"],
        pages=book["pages"],
        dpi=payload.dpi,
    )
    rel_url = f"/generated_books/{pdf_path.name}"
    with db_session() as conn:
        conn.execute(
            "UPDATE Books SET pdf_path = ?, updated_at = ? WHERE id = ?",
            (rel_url, utc_now_iso(), book["id"]),
        )
    log_event("INFO", "pdf_generator", f"Generated print-ready PDF for book {book['id']}", {"dpi": payload.dpi})
    return {"book_id": book["id"], "pdf_url": rel_url}


@app.get("/books/{book_id}/download")
def download_book_pdf(book_id: str) -> FileResponse:
    pdf_file = settings.generated_books_dir / f"{book_id}.pdf"
    if not pdf_file.exists():
        raise HTTPException(status_code=404, detail="PDF not generated yet")
    return FileResponse(path=str(pdf_file), media_type="application/pdf", filename=f"memorybook-{book_id}.pdf")


@app.get("/orders")
def list_orders() -> list[dict[str, Any]]:
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT o.*, b.title AS book_title
            FROM Orders o
            JOIN Books b ON b.id = o.book_id
            ORDER BY o.created_at DESC
            """
        ).fetchall()
    return [dict(r) for r in rows]


@app.post("/orders")
def create_order(payload: OrderCreateRequest) -> dict[str, Any]:
    with db_session() as conn:
        book = conn.execute("SELECT id FROM Books WHERE id = ?", (payload.book_id,)).fetchone()
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        order_id = str(uuid.uuid4())
        now = utc_now_iso()
        amount = round(39.0 * payload.quantity, 2)
        conn.execute(
            """
            INSERT INTO Orders (id, book_id, user_id, format, quantity, amount_usd, status, provider, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (order_id, payload.book_id, "local-user", payload.format, payload.quantity, amount, "queued_local", "local_mvp", now),
        )
    return {"id": order_id, "book_id": payload.book_id, "amount_usd": amount, "status": "queued_local"}


def _dir_size_bytes(directory: Path) -> int:
    if not directory.exists():
        return 0
    return sum(f.stat().st_size for f in directory.rglob("*") if f.is_file())


@app.get("/admin/overview")
def admin_overview() -> dict[str, Any]:
    with db_session() as conn:
        projects = [dict(r) for r in conn.execute("SELECT * FROM Projects ORDER BY updated_at DESC").fetchall()]
        books = [dict(r) for r in conn.execute("SELECT * FROM Books ORDER BY updated_at DESC").fetchall()]
        jobs = [dict(r) for r in conn.execute("SELECT * FROM AIResults ORDER BY created_at DESC LIMIT 30").fetchall()]
        logs = [dict(r) for r in conn.execute("SELECT * FROM Logs ORDER BY created_at DESC LIMIT 50").fetchall()]
        photo_count = conn.execute("SELECT COUNT(*) AS c FROM Photos").fetchone()["c"]
        countries_count = conn.execute("SELECT COUNT(DISTINCT destination) AS c FROM Projects").fetchone()["c"]

    uploads_bytes = _dir_size_bytes(settings.uploads_dir)
    books_bytes = _dir_size_bytes(settings.generated_books_dir)
    total_mb = round((uploads_bytes + books_bytes) / (1024 * 1024), 2)

    return {
        "stats": {
            "photos_uploaded": photo_count,
            "books_created": len(books),
            "countries_visited": countries_count,
            "storage_used_mb": total_mb,
        },
        "projects": projects,
        "books": books,
        "templates_count": len(load_all_templates()),
        "jobs": jobs,
        "logs": logs,
        "settings": {
            "ai_provider": settings.ai_provider,
            "ollama_base_url": settings.ollama_base_url,
            "ollama_text_model": settings.ollama_text_model,
            "ollama_vision_model": settings.ollama_vision_model,
            "blur_threshold": settings.blur_threshold,
            "duplicate_hash_threshold": settings.duplicate_hash_threshold,
            "max_upload_size_mb": settings.max_upload_size_mb,
        },
    }
