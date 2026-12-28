"""Pydantic V2 schemas for Bookings."""

from __future__ import annotations

import uuid
from datetime import date, datetime

from pydantic import BaseModel, Field, model_validator


class BookingCreate(BaseModel):
    listing_id: uuid.UUID
    idempotency_key: str = Field(max_length=64)
    check_in: date
    check_out: date
    guest_note: str | None = None

    @model_validator(mode="after")
    def check_dates(self):
        if self.check_in < date.today():
            raise ValueError("check_in must be today or in the future")
        if self.check_out <= self.check_in:
            raise ValueError("check_out must be after check_in")
        return self


class BookingResponse(BaseModel):
    id: uuid.UUID
    listing_id: uuid.UUID
    guest_id: int
    idempotency_key: str
    check_in: date
    check_out: date
    nights: int
    price_per_night: float
    cleaning_fee: float
    service_fee: float
    total_price: float
    currency: str
    status: str
    payment_status: str
    stripe_payment_intent_id: str | None
    guest_note: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
