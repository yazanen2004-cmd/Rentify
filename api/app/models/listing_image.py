"""
ListingImage model — stores image metadata and AI verification results.

Each image goes through the Trust Layer pipeline:
  1. Upload → S3 presigned URL
  2. Celery task computes SHA-256 hash + perceptual hash
  3. Google Vision API checks for forgery / safety hazards
  4. verification_status is updated: pending → passed | flagged | failed
"""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class ListingImage(Base):
    __tablename__ = "listing_images"

    # ── Primary key ──────────────────────────────────────────────────────
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # ── Foreign key ──────────────────────────────────────────────────────
    listing_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("listings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # ── Storage ──────────────────────────────────────────────────────────
    storage_key: Mapped[str] = mapped_column(String(512), nullable=False)
    url: Mapped[str] = mapped_column(Text, nullable=False)
    content_type: Mapped[str] = mapped_column(String(50), default="image/jpeg")
    size_bytes: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # ── Ordering ─────────────────────────────────────────────────────────
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_cover: Mapped[bool] = mapped_column(Boolean, default=False)

    # ── Trust Layer: Hashes ──────────────────────────────────────────────
    sha256_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    perceptual_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)

    # ── Trust Layer: AI Verification ─────────────────────────────────────
    verification_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="pending"
    )  # pending | processing | passed | flagged | failed
    verification_details: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    forgery_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    safety_score: Mapped[float | None] = mapped_column(Float, nullable=True)

    # ── Timestamps ───────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # ── Relationships ────────────────────────────────────────────────────
    listing: Mapped["Listing"] = relationship("Listing", back_populates="images")
