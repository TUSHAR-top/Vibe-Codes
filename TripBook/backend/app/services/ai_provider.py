"""Local AI provider abstraction with Ollama default and offline fallback."""

from __future__ import annotations

import base64
import json
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any

import httpx

from ..config import settings


class AIProvider(ABC):
    """Abstract interface so local or cloud AI models can be swapped cleanly."""

    @abstractmethod
    async def generate_story(self, context: dict[str, Any]) -> dict[str, Any]:
        """Generate structured travel book story sections."""

    @abstractmethod
    async def generate_caption(self, image_path: Path, context: dict[str, Any]) -> str:
        """Generate a concise caption for a travel photo."""

    @abstractmethod
    async def summarize_trip(self, context: dict[str, Any]) -> str:
        """Summarize a trip into a short narrative blurb."""


class OllamaProvider(AIProvider):
    """Local Ollama provider using Llama 3.2 for text and SmolVLM/Florence-2 for vision."""

    def __init__(
        self,
        base_url: str | None = None,
        text_model: str | None = None,
        vision_model: str | None = None,
    ) -> None:
        self.base_url = (base_url or settings.ollama_base_url).rstrip("/")
        self.text_model = text_model or settings.ollama_text_model
        self.vision_model = vision_model or settings.ollama_vision_model

    async def _call_ollama(self, payload: dict[str, Any], timeout: float = 12.0) -> str | None:
        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                resp = await client.post(f"{self.base_url}/api/generate", json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    return (data.get("response") or "").strip()
        except Exception:
            return None
        return None

    async def generate_caption(self, image_path: Path, context: dict[str, Any]) -> str:
        destination = context.get("destination", "the destination")
        try:
            img_b64 = base64.b64encode(image_path.read_bytes()).decode("utf-8")
            prompt = (
                f"Write a concise, evocative 5-10 word travel photoBook caption for this photo "
                f"taken in {destination}. No hashtags, no quotes."
            )
            response = await self._call_ollama(
                {
                    "model": self.vision_model,
                    "prompt": prompt,
                    "images": [img_b64],
                    "stream": False,
                },
                timeout=8.0,
            )
            if response:
                return response.splitlines()[0].strip(' "\'')[:110]
        except Exception:
            pass
        return self._fallback_caption(context)

    async def generate_story(self, context: dict[str, Any]) -> dict[str, Any]:
        destination = context.get("destination", "Somewhere Unforgettable")
        trip_name = context.get("trip_name", f"{destination} Journey")
        travel_type = context.get("travel_type", "Adventure")
        start_date = context.get("start_date", "")
        end_date = context.get("end_date", "")
        captions = context.get("captions", [])

        prompt = (
            "Return valid JSON only with keys: trip_title, introduction, daily_highlights "
            "(array of 3 objects with day, title, summary), favorite_moment, ending. "
            f"Trip: {trip_name} in {destination} ({travel_type}), {start_date} to {end_date}. "
            f"Photo moments: {', '.join(captions[:8])}."
        )
        raw = await self._call_ollama(
            {"model": self.text_model, "prompt": prompt, "stream": False, "format": "json"},
            timeout=15.0,
        )
        if raw:
            try:
                parsed = json.loads(raw)
                if isinstance(parsed, dict) and "introduction" in parsed:
                    return parsed
            except Exception:
                pass

        return self._fallback_story(context)

    async def summarize_trip(self, context: dict[str, Any]) -> str:
        destination = context.get("destination", "your destination")
        trip_name = context.get("trip_name", "Travel Memories")
        raw = await self._call_ollama(
            {
                "model": self.text_model,
                "prompt": f"Write a 2-sentence warm summary of a trip called '{trip_name}' to {destination}.",
                "stream": False,
            },
            timeout=10.0,
        )
        if raw:
            return raw
        return f"{trip_name} captures golden-hour walks, local flavors, and unforgettable moments across {destination}."

    @staticmethod
    def _fallback_caption(context: dict[str, Any]) -> str:
        destination = context.get("destination", "the city")
        orientation = context.get("orientation", "landscape")
        idx = int(context.get("index", 0))
        templates = [
            f"Walking through {destination}'s peaceful streets.",
            f"Golden hour light over {destination}.",
            f"Savoring local flavors in {destination}.",
            f"Quiet afternoon corners of {destination}.",
            f"Unforgettable views across {destination}.",
            f"Capturing the spirit of {destination}.",
        ]
        if orientation == "portrait":
            templates = [
                f"A timeless portrait from {destination}.",
                f"Quiet street perspectives in {destination}.",
                f"Sunlit architecture in {destination}.",
            ] + templates
        return templates[idx % len(templates)]

    @staticmethod
    def _fallback_story(context: dict[str, Any]) -> dict[str, Any]:
        destination = context.get("destination", "Destination")
        trip_name = context.get("trip_name", f"{destination} Escape")
        travel_type = context.get("travel_type", "Travel")
        return {
            "trip_title": trip_name,
            "introduction": (
                f"Our {travel_type.lower()} journey to {destination} began with curiosity and ended with a lifetime "
                f"of treasured frames. From quiet morning streets to glowing evening horizons, every mile told a story."
            ),
            "daily_highlights": [
                {
                    "day": "Day 1",
                    "title": "Arrival & First Impressions",
                    "summary": f"Stepping into {destination}, soaking in the local rhythm, architecture, and first evening meal.",
                },
                {
                    "day": "Day 2",
                    "title": "Deep Exploration",
                    "summary": f"Wandering through iconic neighborhoods, hidden alleys, and scenic viewpoints across {destination}.",
                },
                {
                    "day": "Day 3",
                    "title": "Golden Hour & Adventure",
                    "summary": f"Chasing the best light, discovering local culture, and capturing our favorite frames in {destination}.",
                },
            ],
            "favorite_moment": (
                f"Standing still as the sun dipped below {destination}, watching the colors shift while everything felt effortless."
            ),
            "ending": (
                f"Though we left {destination} behind, these printed pages keep every laugh, skyline, and quiet pause alive."
            ),
        }


def get_ai_provider() -> AIProvider:
    """Factory returning the configured AI provider."""
    # Extensible for future providers (OpenAI, Anthropic, Gemini, etc.)
    return OllamaProvider()
