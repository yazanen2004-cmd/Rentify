"""
Upload routes — /v1/uploads/* and /v1/listings/{id}/images

Implements:
  POST /uploads                    — get a presigned upload URL (S3 simulation)
  POST /listings/{id}/images       — attach uploaded image & trigger verification
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.db.database import get_db
from app.models.listing import Listing
from app.models.listing_image import ListingImage
from app.models.user import User
from app.schemas.upload import ImageAttach, PresignedUrlRequest, PresignedUrlResponse
from app.workers.tasks.upload_pipeline import verify_listing_image

router = APIRouter(tags=["Uploads"])


# ── POST /uploads — generate presigned upload URL ────────────────────────────
@router.post("/uploads", response_model=PresignedUrlResponse)
def init_upload(
    data: PresignedUrlRequest,
    current_user: User = Depends(get_current_user),
):
    """
    In production, this generates a real S3 presigned URL.
    For now, it returns a deterministic key + simulated URL.
    Replace the body with boto3 generate_presigned_url() when S3 is ready.
    """
    key = f"listings/{current_user.id}/{uuid.uuid4()}/{data.filename}"
    bucket = settings.s3_bucket_name

    # TODO: Replace with real boto3 presigned URL generation
    upload_url = f"https://{bucket}.s3.amazonaws.com/{key}?X-Amz-Signature=simulated"
    public_url = f"https://{bucket}.s3.amazonaws.com/{key}"

    return PresignedUrlResponse(
        upload_url=upload_url,
        storage_key=key,
        public_url=public_url,
    )


# ── POST /listings/{id}/images — attach image & trigger AI pipeline ──────────
@router.post(
    "/listings/{listing_id}/images",
    status_code=status.HTTP_201_CREATED,
)
def attach_image(
    listing_id: uuid.UUID,
    data: ImageAttach,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Verify ownership
    listing = db.query(Listing).filter_by(id=listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not the listing owner")

    # Create image record
    image = ListingImage(
        listing_id=listing_id,
        storage_key=data.storage_key,
        url=data.url,
        content_type=data.content_type,
        size_bytes=data.size_bytes,
        position=data.position,
        is_cover=data.is_cover,
        verification_status="pending",
    )
    db.add(image)
    db.commit()
    db.refresh(image)

    # Dispatch Celery verification task (non-blocking)
    verify_listing_image.delay(str(image.id), image.url)

    return {
        "id": str(image.id),
        "verification_status": image.verification_status,
        "message": "Image attached. Verification in progress.",
    }
