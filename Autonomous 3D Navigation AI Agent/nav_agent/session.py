"""Session persistence and relative case-file resolution."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from nav_agent.models import Constraints, MalformedInputError


def resolve_case_file(case_ref: str, scene_dir: Path) -> Path:
    """Resolve a case reference like 'B' or 'case B' to '<scene_dir>/case_b.json'."""
    cleaned = case_ref.strip().lower()
    match = re.search(r"(?:case[\s_-]*)?([a-z0-9]+)$", cleaned)
    if not match:
        raise MalformedInputError(f"Cannot resolve case reference: {case_ref!r}")
    token = match.group(1)
    candidate = scene_dir / f"case_{token}.json"
    if not candidate.exists():
        # Also try exact token.json
        alt = scene_dir / f"{token}.json"
        if alt.exists():
            return alt
        raise MalformedInputError(f"Referenced case file not found: {candidate}")
    return candidate


def load_session(session_path: Path) -> dict[str, Any] | None:
    """Load session state from JSON if the file exists."""
    if not session_path.exists():
        return None
    try:
        with session_path.open("r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as exc:
        raise MalformedInputError(f"Failed to read session file {session_path}: {exc}") from exc
    if not isinstance(data, dict) or "constraints" not in data:
        raise MalformedInputError(f"Malformed session file {session_path}: missing 'constraints'.")
    return data


def save_session(
    session_path: Path,
    scene_id: str,
    constraints: Constraints,
    request: str,
    history: list[dict[str, Any]] | None = None,
) -> None:
    """Persist constraints, scene_id, and request history to session.json."""
    session_path.parent.mkdir(parents=True, exist_ok=True)
    updated_history = list(history or [])
    updated_history.append({"scene_id": scene_id, "request": request})
    payload = {
        "scene_id": scene_id,
        "constraints": constraints.to_session_dict(),
        "history": updated_history,
    }
    with session_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
