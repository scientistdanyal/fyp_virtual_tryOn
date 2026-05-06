from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class BodyMeasurements(BaseModel):
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    hips_cm: Optional[float] = None
    size: Optional[str] = None  # XS / S / M / L / XL


class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=80)
    avatar_url: Optional[str] = None
    measurements: Optional[BodyMeasurements] = None
    style_tags: Optional[list[str]] = None
    privacy_settings: Optional[dict[str, bool]] = None
    notification_settings: Optional[dict[str, bool]] = None


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    avatar_url: Optional[str] = None
    measurements: Optional[BodyMeasurements] = None
    style_tags: list[str] = Field(default_factory=list)
    privacy_settings: dict[str, bool] = Field(default_factory=dict)
    notification_settings: dict[str, bool] = Field(default_factory=dict)
    is_premium: bool = False
    created_at: datetime


class UserInDB(BaseModel):
    id: str
    name: str
    email: str
    password_hash: str
    avatar_url: Optional[str] = None
    measurements: Optional[BodyMeasurements] = None
    style_tags: list[str] = Field(default_factory=list)
    privacy_settings: dict[str, bool] = Field(default_factory=dict)
    notification_settings: dict[str, bool] = Field(default_factory=dict)
    is_premium: bool = False
    created_at: datetime
    updated_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
