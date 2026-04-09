from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str | None = None
    job_title: str | None = None


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str | None = None
    job_title: str | None = None
    profile_image: str | None = None
    id_image: str | None = None
    verification_status: str
    role: str
    rating_average: float
    rating_count: int
    created_at: datetime

    class Config:
        from_attributes = True
class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str

class UserUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    job_title: str | None = None
    profile_image: str | None = None
    id_image: str | None = None