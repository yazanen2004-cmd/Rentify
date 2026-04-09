"""
Booking model — enforces double-booking prevention at the DB level.

Uses PostgreSQL daterange with an EXCLUDE USING gist constraint so that
no two confirmed bookings for the same listing can have overlapping
stay periods.  The range is [check_in, check_out) — inclusive start,
exclusive end — which is the industry standard.
"""

from __future__ import annotations

import uuid
from datetime import date, datetime, timezone

from sqlalchemy import (
    Column,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID, ExcludeConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class Booking(Base):
    __tablename__ = "bookings"

    # ── Primary key ──────────────────────────────────────────────────────
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # ── Idempotency key (client-supplied, prevents duplicate bookings) ──
    idempotency_key: Mapped[str] = mapped_column(
        String(64), unique=True, nullable=False, index=True
    )

    # ── Foreign keys ─────────────────────────────────────────────────────
    listing_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("listings.id", ondelete="CASCADE"),
        nullable=False,
    )
    guest_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )

    # ── Stay dates ───────────────────────────────────────────────────────
    check_in: Mapped[date] = mapped_column(Date, nullable=False)
    check_out: Mapped[date] = mapped_column(Date, nullable=False)

    # The daterange column is built as a generated column so the EXCLUDE
    # constraint can reference it directly.  Postgres expression:
    #   daterange(check_in, check_out, '[)')
    # We create this via raw DDL in the table args below.

    # ── Pricing snapshot (frozen at booking time) ────────────────────────
    nights: Mapped[int] = mapped_column(Integer, nullable=False)
    price_per_night: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)
    cleaning_fee: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    service_fee: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    total_price: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), nullable=False, default="SAR")

    # ── Stripe / Escrow ──────────────────────────────────────────────────
    stripe_payment_intent_id: Mapped[str | None] = mapped_column(
        String(255), nullable=True, unique=True
    )
    payment_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending"
    )  # pending | authorized | captured | refunded | failed

    # ── Booking lifecycle ────────────────────────────────────────────────
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending"
    )  # pending | confirmed | cancelled | completed

    guest_note: Mapped[str | None] = mapped_column(Text, nullable=True)

    # ── Timestamps ───────────────────────────────────────────────────────
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ── Relationships ────────────────────────────────────────────────────
    listing: Mapped["Listing"] = relationship("Listing", back_populates="bookings")

    # ── Table-level constraints & indexes ────────────────────────────────
    __table_args__ = (
        # ──────────────────────────────────────────────────────────────────
        # EXCLUDE USING gist — prevents overlapping confirmed bookings
        # for the same listing.  Requires btree_gist extension.
        #
        #   CREATE EXTENSION IF NOT EXISTS btree_gist;
        #
        # The constraint says:
        #   "No two rows with the same listing_id AND status='confirmed'
        #    may have overlapping daterange(check_in, check_out, '[)')."
        #
        # We use raw text() elements because SQLAlchemy's ExcludeConstraint
        # needs exact operator specifications.
        # ──────────────────────────────────────────────────────────────────
        ExcludeConstraint(
            (Column("listing_id"), "="),
            (text("daterange(check_in, check_out, '[)')"), "&&"),
            using="gist",
            where=text("status = 'confirmed'"),
            name="excl_booking_overlap",
        ),
        Index("ix_bookings_listing_status", "listing_id", "status"),
        Index("ix_bookings_guest", "guest_id"),
    )
