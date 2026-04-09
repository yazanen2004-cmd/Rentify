"""Pydantic V2 schemas for Contacts."""

from __future__ import annotations

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, EmailStr, Field


class ContactStatus(str, Enum):
    unread = "unread"
    read = "read"
    responded = "responded"


class ContactCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    phone: str | None = None
    subject: str = Field(min_length=1, max_length=255)
    message: str = Field(min_length=1)


class ContactResponse(BaseModel):
    id: int
    user_id: int | None
    name: str
    email: str
    phone: str | None
    subject: str
    message: str
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ContactUpdate(BaseModel):
    status: ContactStatus | None = None
