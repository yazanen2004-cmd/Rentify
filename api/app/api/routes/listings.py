"""
Listings routes — /v1/listings/*

Supports:
  GET  /listings       — geo search (lat/lng + radius), full-text (q), filters
  POST /listings       — create listing (host only)
  GET  /listings/{id}  — detail view
"""

from __future__ import annotations

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from geoalchemy2.functions import ST_DWithin, ST_MakePoint, ST_SetSRID
from sqlalchemy import cast, func
from sqlalchemy.orm import Session, joinedload, subqueryload

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.listing import Listing
from app.models.listing_image import ListingImage
from app.models.user import User
from app.schemas.listing import (
    ListingBrief,
    ListingCreate,
    ListingResponse,
    ListingUpdate,
)

router = APIRouter(prefix="/listings", tags=["Listings"])


# ── GET /listings — search with geo, text, and filters ───────────────────────
@router.get("/", response_model=list[ListingBrief])
def search_listings(
    db: Session = Depends(get_db),
    q: Optional[str] = Query(None, description="Full-text search query"),
    lat: Optional[float] = Query(None, ge=-90, le=90),
    lng: Optional[float] = Query(None, ge=-180, le=180),
    radius: float = Query(5000, ge=100, le=50000, description="Search radius in metres"),
    property_type: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    bedrooms: Optional[int] = Query(None, ge=0),
    max_guests: Optional[int] = Query(None, ge=1),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
):
    query = db.query(Listing).filter(Listing.is_active.is_(True))

    # ── Geo filter (PostGIS ST_DWithin) ──────────────────────────────
    if lat is not None and lng is not None:
        point = cast(
            ST_SetSRID(ST_MakePoint(lng, lat), 4326),
            Listing.location.type,
        )
        query = query.filter(ST_DWithin(Listing.location, point, radius))

    # ── Full-text search (tsvector + plainto_tsquery) ────────────────
    if q:
        ts_query = func.plainto_tsquery("english", q)
        query = query.filter(Listing.search_vector.op("@@")(ts_query))

    # ── Attribute filters ────────────────────────────────────────────
    if property_type:
        query = query.filter(Listing.property_type == property_type)
    if min_price is not None:
        query = query.filter(Listing.price_per_night >= min_price)
    if max_price is not None:
        query = query.filter(Listing.price_per_night <= max_price)
    if bedrooms is not None:
        query = query.filter(Listing.bedrooms >= bedrooms)
    if max_guests is not None:
        query = query.filter(Listing.max_guests >= max_guests)

    # ── Pagination ───────────────────────────────────────────────────
    offset = (page - 1) * size
    listings = query.order_by(Listing.created_at.desc()).offset(offset).limit(size).all()

    results = []
    for listing in listings:
        cover = (
            db.query(ListingImage)
            .filter_by(listing_id=listing.id, is_cover=True)
            .first()
        )
        results.append(
            ListingBrief(
                id=listing.id,
                title=listing.title,
                property_type=listing.property_type,
                price_per_night=float(listing.price_per_night),
                currency=listing.currency,
                city=listing.city,
                country=listing.country,
                is_verified=listing.is_verified,
                trust_score=listing.trust_score,
                cover_image=cover.url if cover else None,
            )
        )
    return results


# ── POST /listings — create a new listing ────────────────────────────────────
@router.post("/", response_model=ListingResponse, status_code=status.HTTP_201_CREATED)
def create_listing(
    data: ListingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    wkt_point = f"SRID=4326;POINT({data.longitude} {data.latitude})"

    listing = Listing(
        host_id=current_user.id,
        title=data.title.model_dump(),
        description=data.description.model_dump(),
        property_type=data.property_type,
        bedrooms=data.bedrooms,
        bathrooms=data.bathrooms,
        max_guests=data.max_guests,
        area_sqm=data.area_sqm,
        price_per_night=data.price_per_night,
        currency=data.currency,
        cleaning_fee=data.cleaning_fee,
        service_fee_pct=data.service_fee_pct,
        location=wkt_point,
        address=data.address,
        city=data.city,
        country=data.country,
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return listing


# ── PATCH /listings/{id} — update listing ────────────────────────────────────
@router.patch("/{listing_id}", response_model=ListingResponse)
def update_listing(
    listing_id: uuid.UUID,
    data: ListingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your listing")

    update_data = data.model_dump(exclude_unset=True)

    # Handle localized text fields
    if "title" in update_data and update_data["title"] is not None:
        update_data["title"] = data.title.model_dump()
    if "description" in update_data and update_data["description"] is not None:
        update_data["description"] = data.description.model_dump()

    # Handle coordinate update
    if "latitude" in update_data or "longitude" in update_data:
        lat = update_data.pop("latitude", None)
        lng = update_data.pop("longitude", None)
        if lat is not None and lng is not None:
            update_data["location"] = f"SRID=4326;POINT({lng} {lat})"

    for field, value in update_data.items():
        setattr(listing, field, value)

    db.commit()
    db.refresh(listing)
    return listing


# ── GET /listings/{id} — detail ──────────────────────────────────────────────
@router.get("/{listing_id}", response_model=ListingResponse)
def get_listing(listing_id: uuid.UUID, db: Session = Depends(get_db)):
    listing = (
        db.query(Listing)
        .options(joinedload(Listing.images))
        .filter(Listing.id == listing_id)
        .first()
    )
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return listing
