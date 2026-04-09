"""
Verification admin routes — /v1/verification/*

GET /verification/listings/{listing_id}  — view AI verification status of all images
"""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.listing import Listing
from app.models.listing_image import ListingImage
from app.models.user import User
from app.schemas.upload import ImageVerificationOut

router = APIRouter(prefix="/verification", tags=["AI Verification"])


@router.get(
    "/listings/{listing_id}",
    response_model=list[ImageVerificationOut],
)
def get_listing_verification(
    listing_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    listing = db.query(Listing).filter_by(id=listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    # Only the host or an admin can view verification details
    if listing.host_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")

    images = (
        db.query(ListingImage)
        .filter_by(listing_id=listing_id)
        .order_by(ListingImage.position)
        .all()
    )
    return images
