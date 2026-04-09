"""
Listing model — the core property entity for Rentify.

Key DB features:
  • JSONB title/description for bilingual (en/ar) support
  • PostGIS geography(Point, 4326) for geo-spatial queries via ST_DWithin
  • GIN-indexed tsvector column for full-text search on title + description
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from geoalchemy2 import Geography
from sqlalchemy import (
    Boolean,
    Computed,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, TSVECTOR, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class Listing(Base):
    __tablename__ = "listings"

    # ── Primary key ──────────────────────────────────────────────────────
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # ── Owner ────────────────────────────────────────────────────────────
    host_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    # ── Bilingual content (JSONB) ────────────────────────────────────────
    # Expected shape: {"en": "...", "ar": "..."}
    title: Mapped[dict] = mapped_column(JSONB, nullable=False)
    description: Mapped[dict] = mapped_column(JSONB, nullable=False)

    # ── Property details ─────────────────────────────────────────────────
    property_type: Mapped[str] = mapped_column(
        String(50), nullable=False, default="apartment"
    )  # apartment | villa | studio | chalet | house
    bedrooms: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    bathrooms: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    max_guests: Mapped[int] = mapped_column(Integer, nullable=False, default=2)
    area_sqm: Mapped[float | None] = mapped_column(Float, nullable=True)

    # ── Pricing ──────────────────────────────────────────────────────────
    price_per_night: Mapped[float] = mapped_column(
        Numeric(10, 2), nullable=False
    )
    currency: Mapped[str] = mapped_column(String(3), nullable=False, default="SAR")
    cleaning_fee: Mapped[float] = mapped_column(
        Numeric(10, 2), nullable=False, default=0
    )
    service_fee_pct: Mapped[float] = mapped_column(
        Numeric(5, 2), nullable=False, default=10.00
    )

    # ── Location — PostGIS ───────────────────────────────────────────────
    # Stored as geography(Point, 4326) so ST_DWithin works in metres.
    location: Mapped[str] = mapped_column(
        Geography(geometry_type="POINT", srid=4326), nullable=False
    )
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    country: Mapped[str] = mapped_column(String(100), nullable=False, default="SA")

    # ── Trust Layer status ───────────────────────────────────────────────
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    trust_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)

    # ── Full-text search ─────────────────────────────────────────────────
    # Generated tsvector combining English title + description.
    # The column is auto-maintained by Postgres via a stored generated column.
    search_vector: Mapped[str | None] = mapped_column(
        TSVECTOR,
        Computed(
            "to_tsvector('english', coalesce(title->>'en','') || ' ' || coalesce(description->>'en',''))",
            persisted=True,
        ),
    )

    # ── Timestamps ───────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── Relationships ────────────────────────────────────────────────────
    images: Mapped[list["ListingImage"]] = relationship(
        "ListingImage", back_populates="listing", cascade="all, delete-orphan"
    )
    bookings: Mapped[list["Booking"]] = relationship(
        "Booking", back_populates="listing", cascade="all, delete-orphan"
    )

    # ── Indexes ──────────────────────────────────────────────────────────
    __table_args__ = (
        # GIN index for full-text search
        Index("ix_listings_search_vector", "search_vector", postgresql_using="gin"),
        # GIST index on geography for spatial queries
        Index("ix_listings_location", "location", postgresql_using="gist"),
    )
