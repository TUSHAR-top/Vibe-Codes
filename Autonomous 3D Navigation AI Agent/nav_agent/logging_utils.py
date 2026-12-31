"""Structured JSONL event logger for agent runs."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


class JsonlLogger:
    """Writes one JSON object per line to a run log file."""

    def __init__(self, log_path: Path | None = None) -> None:
        self.log_path = log_path
        self.events: list[dict[str, Any]] = []
        if self.log_path is not None:
            self.log_path.parent.mkdir(parents=True, exist_ok=True)

    @classmethod
    def for_run(cls, logs_dir: Path, scene_id: str) -> JsonlLogger:
        ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        safe_id = "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in scene_id)
        return cls(logs_dir / f"run_{ts}_{safe_id}.jsonl")

    def log(self, event_type: str, **data: Any) -> None:
        record: dict[str, Any] = {
            "ts": datetime.now(timezone.utc).isoformat(),
            "event": event_type,
            **data,
        }
        self.events.append(record)
        if self.log_path is not None:
            with self.log_path.open("a", encoding="utf-8") as f:
                f.write(json.dumps(record, ensure_ascii=False) + "\n")
