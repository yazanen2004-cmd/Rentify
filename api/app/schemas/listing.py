"""Pydantic V2 schemas for Listings."""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, Field, field_validator


# ── Localised text helper ────────────────────────────────────────────────────
class LocalizedText(BaseModel):
    """Bilingual text field — at least one language required."""
    en: str | None = None
    ar: str | None = None

    @field_validator("ar", mode="before")
    @classmethod
    def at_least_one_language(cls, v, info):
        en = info.data.get("en")
        if not en and not v:
            raise ValueError("At least one of 'en' or 'ar' must be provided")
        return v


# ── Create ───────────────────────────────────────────────────────────────────
class ListingCreate(BaseModel):
    title: LocalizedText
    description: LocalizedText
    property_type: str = Field(default="apartment", max_length=50)
    bedrooms: int = Field(default=1, ge=0)
    bathrooms: int = Field(default=1, ge=0)
    max_guests: int = Field(default=2, ge=1)
    area_sqm: float | None = None

    price_per_night: float = Field(gt=0)
    currency: str = Field(default="SAR", max_length=3)
    cleaning_fee: float = Field(default=0, ge=0)
    service_fee_pct: float = Field(default=10.0, ge=0, le=100)

    # Coordinates for PostGIS POINT
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    address: str | None = None
    city: str | None = None
    country: str = Field(default="SA", max_length=100)


class ListingUpdate(BaseModel):
    title: LocalizedText | None = None
    description: LocalizedText | None = None
    property_type: str | None = None
    bedrooms: int | None = None
    bathrooms: int | None = None
    max_guests: int | None = None
    area_sqm: float | None = None
    price_per_night: float | None = None
    cleaning_fee: float | None = None
    latitude: float | None = None
    longitude: float | None = None
    address: str | None = None
    city: str | None = None
    country: str | None = None
    is_active: bool | None = None


# ── Response ─────────────────────────────────────────────────────────────────
class ListingImageOut(BaseModel):
    id: uuid.UUID
    url: str
    position: int
    is_cover: bool
    verification_status: str

    model_config = {"from_attributes": True}


class ListingResponse(BaseModel):
    id: uuid.UUID
    host_id: int
    title: dict
    description: dict
    property_type: str
    bedrooms: int
    bathrooms: int
    max_guests: int
    area_sqm: float | None
    price_per_night: float
    currency: str
    cleaning_fee: float
    service_fee_pct: float
    address: str | None
    city: str | None
    country: str
    is_verified: bool
    is_active: bool
    trust_score: float
    images: list[ListingImageOut] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ListingBrief(BaseModel):
    """Lightweight listing card for search results."""
    id: uuid.UUID
    title: dict
    property_type: str
    price_per_night: float
    currency: str
    city: str | None
    country: str
    is_verified: bool
    trust_score: float
    cover_image: str | None = None

    model_config = {"from_attributes": True}
