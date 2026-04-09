"""Pydantic V2 schemas for media uploads & image verification."""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel


class PresignedUrlRequest(BaseModel):
    filename: str
    content_type: str = "image/jpeg"


class PresignedUrlResponse(BaseModel):
    upload_url: str
    storage_key: str
    public_url: str


class ImageAttach(BaseModel):
    storage_key: str
    url: str
    content_type: str = "image/jpeg"
    size_bytes: int | None = None
    position: int = 0
    is_cover: bool = False


class ImageVerificationOut(BaseModel):
    id: uuid.UUID
    url: str
    verification_status: str
    sha256_hash: str | None
    perceptual_hash: str | None
    forgery_score: float | None
    safety_score: float | None
    verification_details: dict | None
    verified_at: datetime | None

    model_config = {"from_attributes": True}
