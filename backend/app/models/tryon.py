from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime


class TryOnRequest(BaseModel):
    category: Literal["tops", "bottoms", "one-pieces"]
    garment_photo_type: Literal["model", "flat-lay"] = "flat-lay"
    num_samples: int = Field(1, ge=1, le=4)
    num_timesteps: int = Field(30, ge=20, le=50)
    guidance_scale: float = Field(1.5, ge=1.0, le=5.0)
    seed: int = 42
    product_id: Optional[str] = None  # optionally link to a catalog product


class TryOnOut(BaseModel):
    id: str
    user_id: str
    person_image_url: str
    garment_image_url: str
    result_urls: list[str]
    category: str
    product_id: Optional[str] = None
    created_at: datetime
