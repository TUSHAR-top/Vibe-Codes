"""Pydantic schemas for MemoryBook AI API requests and responses."""

from __future__ import annotations

from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


TravelType = Literal["Solo", "Couple", "Family", "Friends", "Adventure", "Business"]
PageSizeKey = Literal["A4", "Square", "Landscape", "Portrait", "Hardcover"]


class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    trip_name: str = Field(..., min_length=1, max_length=160)
    destination: str = Field(..., min_length=1, max_length=120)
    start_date: str
    end_date: str
    travel_type: TravelType = "Couple"
    template_id: str = "japan"
    page_size: PageSizeKey = "Hardcover"


class ProjectResponse(BaseModel):
    id: str
    name: str
    trip_name: str
    destination: str
    start_date: str
    end_date: str
    travel_type: str
    template_id: str
    page_size: str
    status: str
    cover_image: Optional[str] = None
    photo_count: int = 0
    created_at: str
    updated_at: str


class GenerateLayoutRequest(BaseModel):
    project_id: str
    template_id: Optional[str] = None
    page_size: Optional[PageSizeKey] = None


class GenerateStoryRequest(BaseModel):
    project_id: str
    book_id: Optional[str] = None


class GeneratePdfRequest(BaseModel):
    book_id: str
    dpi: int = Field(default=300, ge=72, le=600)


class BookUpdateRequest(BaseModel):
    title: Optional[str] = None
    pages: Optional[list[dict[str, Any]]] = None
    story: Optional[dict[str, Any]] = None


class OrderCreateRequest(BaseModel):
    book_id: str
    format: str = "Hardcover Classic"
    quantity: int = Field(default=1, ge=1, le=50)
