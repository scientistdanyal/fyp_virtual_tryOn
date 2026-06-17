from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel


class GarmentPhotoOut(BaseModel):
    id: str
    user_id: str
    image_url: str
    category: Optional[Literal["tops", "bottoms", "one-pieces"]] = None
    name: Optional[str] = None
    created_at: datetime
