"""
Bookings routes — /v1/bookings/*

Implements:
  POST /bookings  — create booking (idempotent via idempotency_key)
  GET  /bookings  — list bookings for the current user (guest view)
"""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import exc as sa_exc
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.booking import Booking
from app.models.listing import Listing
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingResponse

router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.post("/", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking(
    data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # ── Idempotency: return existing booking if key already used ─────
    existing = db.query(Booking).filter_by(idempotency_key=data.idempotency_key).first()
    if existing:
        return existing

    # ── Validate listing exists & is active ──────────────────────────
    listing = db.query(Listing).filter_by(id=data.listing_id, is_active=True).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found or inactive")

    # ── Cannot book your own property ────────────────────────────────
    if listing.host_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot book your own listing")

    # ── Compute pricing snapshot ─────────────────────────────────────
    nights = (data.check_out - data.check_in).days
    if nights <= 0:
        raise HTTPException(status_code=400, detail="Invalid stay duration")

    subtotal = float(listing.price_per_night) * nights
    cleaning = float(listing.cleaning_fee)
    service_fee = round(subtotal * float(listing.service_fee_pct) / 100, 2)
    total = round(subtotal + cleaning + service_fee, 2)

    booking = Booking(
        listing_id=listing.id,
        guest_id=current_user.id,
        idempotency_key=data.idempotency_key,
        check_in=data.check_in,
        check_out=data.check_out,
        nights=nights,
        price_per_night=float(listing.price_per_night),
        cleaning_fee=cleaning,
        service_fee=service_fee,
        total_price=total,
        currency=listing.currency,
        status="pending",
        payment_status="pending",
        guest_note=data.guest_note,
    )

    try:
        db.add(booking)
        db.commit()
        db.refresh(booking)
    except sa_exc.IntegrityError as e:
        db.rollback()
        error_str = str(e.orig)
        if "excl_booking_overlap" in error_str:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="These dates overlap with an existing confirmed booking",
            )
        raise HTTPException(status_code=400, detail="Booking could not be created")

    return booking


# ── PATCH /bookings/{id}/cancel — cancel a booking ─────────────────────────
@router.patch("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # Only the guest or the listing host can cancel
    listing = db.query(Listing).filter(Listing.id == booking.listing_id).first()
    if booking.guest_id != current_user.id and (listing and listing.host_id != current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to cancel this booking")

    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Booking is already cancelled")

    if booking.status == "completed":
        raise HTTPException(status_code=400, detail="Cannot cancel a completed booking")

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)
    return booking


@router.get("/", response_model=list[BookingResponse])
def list_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    status_filter: str | None = Query(None, alias="status"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
):
    query = db.query(Booking).filter(Booking.guest_id == current_user.id)
    if status_filter:
        query = query.filter(Booking.status == status_filter)
    offset = (page - 1) * size
    return query.order_by(Booking.created_at.desc()).offset(offset).limit(size).all()
