"""SQLite database initialization and repository helpers."""

from __future__ import annotations

import json
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Generator

from .config import settings


def utc_now_iso() -> str:
    """Return an ISO-8601 UTC timestamp string."""
    return datetime.now(timezone.utc).isoformat()


def get_connection() -> sqlite3.Connection:
    """Create a SQLite connection with row factory and foreign keys enabled."""
    conn = sqlite3.connect(str(settings.database_path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def db_session() -> Generator[sqlite3.Connection, None, None]:
    """Context manager that commits on success and rolls back on failure."""
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS Users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    plan TEXT DEFAULT 'free',
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    country TEXT,
    config_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Projects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    trip_name TEXT NOT NULL,
    destination TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    travel_type TEXT NOT NULL,
    template_id TEXT NOT NULL,
    page_size TEXT NOT NULL DEFAULT 'Hardcover',
    status TEXT NOT NULL DEFAULT 'draft',
    cover_image TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Photos (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    thumbnail_path TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    orientation TEXT NOT NULL,
    sharpness_score REAL NOT NULL,
    brightness_score REAL NOT NULL,
    quality_score REAL NOT NULL,
    is_duplicate INTEGER NOT NULL DEFAULT 0,
    is_blurry INTEGER NOT NULL DEFAULT 0,
    is_selected INTEGER NOT NULL DEFAULT 1,
    caption TEXT DEFAULT '',
    taken_at TEXT,
    phash TEXT NOT NULL,
    dominant_colors TEXT NOT NULL DEFAULT '[]',
    has_faces INTEGER NOT NULL DEFAULT 0,
    face_boxes TEXT NOT NULL DEFAULT '[]',
    metadata_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    FOREIGN KEY (project_id) REFERENCES Projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Books (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    template_id TEXT NOT NULL,
    page_size TEXT NOT NULL DEFAULT 'Hardcover',
    story_json TEXT,
    pdf_path TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (project_id) REFERENCES Projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Pages (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL,
    page_number INTEGER NOT NULL,
    page_type TEXT NOT NULL,
    title TEXT NOT NULL,
    layout_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (book_id) REFERENCES Books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Orders (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    format TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    amount_usd REAL NOT NULL DEFAULT 39.0,
    status TEXT NOT NULL DEFAULT 'draft',
    provider TEXT DEFAULT 'local_mvp',
    created_at TEXT NOT NULL,
    FOREIGN KEY (book_id) REFERENCES Books(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS AIResults (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    job_type TEXT NOT NULL,
    images_uploaded INTEGER NOT NULL DEFAULT 0,
    duplicates_removed INTEGER NOT NULL DEFAULT 0,
    blurred_removed INTEGER NOT NULL DEFAULT 0,
    best_photos_selected INTEGER NOT NULL DEFAULT 0,
    average_quality REAL NOT NULL DEFAULT 0.0,
    status TEXT NOT NULL DEFAULT 'completed',
    details_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    FOREIGN KEY (project_id) REFERENCES Projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Logs (
    id TEXT PRIMARY KEY,
    level TEXT NOT NULL,
    source TEXT NOT NULL,
    message TEXT NOT NULL,
    context_json TEXT DEFAULT '{}',
    created_at TEXT NOT NULL
);
"""


def init_db() -> None:
    """Initialize SQLite schema and ensure default local user exists."""
    with db_session() as conn:
        conn.executescript(SCHEMA_SQL)
        row = conn.execute("SELECT id FROM Users WHERE id = ?", ("local-user",)).fetchone()
        if not row:
            conn.execute(
                "INSERT INTO Users (id, name, email, plan, created_at) VALUES (?, ?, ?, ?, ?)",
                ("local-user", "Local Traveler", "traveler@memorybook.local", "studio", utc_now_iso()),
            )


def log_event(level: str, source: str, message: str, context: dict[str, Any] | None = None) -> None:
    """Persist an operational log entry to SQLite."""
    try:
        with db_session() as conn:
            conn.execute(
                "INSERT INTO Logs (id, level, source, message, context_json, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (str(uuid.uuid4()), level.upper(), source, message, json.dumps(context or {}), utc_now_iso()),
            )
    except Exception:
        # Never let logging break request execution
        pass
