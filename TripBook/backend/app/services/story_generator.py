"""Travel story generation service backed by AIProvider."""

from __future__ import annotations

from typing import Any

from .ai_provider import get_ai_provider


async def generate_travel_story(project: dict[str, Any], photos: list[dict[str, Any]]) -> dict[str, Any]:
    """Generate structured travel story sections for a project."""
    provider = get_ai_provider()
    captions = [p.get("caption", "") for p in photos if p.get("caption")]
    context = {
        "trip_name": project.get("trip_name", project.get("name")),
        "destination": project.get("destination", "Unknown"),
        "travel_type": project.get("travel_type", "Adventure"),
        "start_date": project.get("start_date", ""),
        "end_date": project.get("end_date", ""),
        "captions": captions,
    }
    return await provider.generate_story(context)
