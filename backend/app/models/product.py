from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime


CATEGORIES = Literal["tops", "bottoms", "one-pieces", "shoes", "accessories"]


class ColorVariant(BaseModel):
    name: str
    hex: str


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    brand: str = Field(..., min_length=1, max_length=80)
    category: CATEGORIES
    price: float = Field(..., gt=0)
    description: Optional[str] = None
    images: list[str] = []
    sizes: list[str] = []
    colors: list[ColorVariant] = []
    tags: list[str] = []


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)
    brand: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    description: Optional[str] = None
    images: Optional[list[str]] = None
    sizes: Optional[list[str]] = None
    colors: Optional[list[ColorVariant]] = None
    tags: Optional[list[str]] = None


class ProductOut(BaseModel):
    id: str
    name: str
    brand: str
    category: str
    price: float
    description: Optional[str] = None
    images: list[str] = []
    sizes: list[str] = []
    colors: list[ColorVariant] = []
    tags: list[str] = []
    created_at: datetime
