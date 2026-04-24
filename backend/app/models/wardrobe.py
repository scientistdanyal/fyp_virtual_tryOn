from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class WardrobeItemCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    brand: Optional[str] = None
    category: Optional[str] = None   # tops / bottoms / one-pieces / shoes / accessories
    color: Optional[str] = None
    size: Optional[str] = None
    image_url: Optional[str] = None
    product_id: Optional[str] = None  # link to catalog product
    tags: list[str] = []


class WardrobeItemOut(BaseModel):
    id: str
    name: str
    brand: Optional[str] = None
    category: Optional[str] = None
    color: Optional[str] = None
    size: Optional[str] = None
    image_url: Optional[str] = None
    product_id: Optional[str] = None
    tags: list[str] = []
    added_at: datetime


class WardrobeItemUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=120)
    brand: Optional[str] = None
    category: Optional[str] = None
    color: Optional[str] = None
    size: Optional[str] = None
    image_url: Optional[str] = None
    tags: Optional[list[str]] = None


class WardrobeOut(BaseModel):
    user_id: str
    items: list[WardrobeItemOut] = []
    total: int = 0
