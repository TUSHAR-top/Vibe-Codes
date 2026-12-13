"""Template loader syncing JSON templates into SQLite."""

from __future__ import annotations

import json
from typing import Any

from ..config import settings
from ..db import db_session, utc_now_iso


def load_all_templates() -> list[dict[str, Any]]:
    """Read all JSON templates from templates/ and upsert into SQLite Templates table."""
    templates: list[dict[str, Any]] = []
    if not settings.templates_dir.exists():
        return templates

    for path in sorted(settings.templates_dir.glob("*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            templates.append(data)
        except Exception:
            continue

    now = utc_now_iso()
    with db_session() as conn:
        for tpl in templates:
            conn.execute(
                """
                INSERT INTO Templates (id, name, category, description, country, config_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    name = excluded.name,
                    category = excluded.category,
                    description = excluded.description,
                    country = excluded.country,
                    config_json = excluded.config_json
                """,
                (
                    tpl["id"],
                    tpl["name"],
                    tpl.get("category", "style"),
                    tpl.get("description", ""),
                    tpl.get("country"),
                    json.dumps(tpl),
                    now,
                ),
            )

    return templates


def get_template_by_id(template_id: str) -> dict[str, Any] | None:
    """Return a single template definition by ID."""
    path = settings.templates_dir / f"{template_id}.json"
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    for tpl in load_all_templates():
        if tpl["id"] == template_id:
            return tpl
    return None
