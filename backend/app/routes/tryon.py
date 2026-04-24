import uuid
import os
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File, Form
from fastapi.responses import FileResponse
from typing import Literal, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.database import get_db
from app.deps import get_current_user_id
from app.models.tryon import TryOnOut
from app.services import tryon_service
from app.config import settings

router = APIRouter(prefix="/tryon", tags=["tryon"])


@router.post("/", response_model=TryOnOut, status_code=status.HTTP_201_CREATED)
async def run_tryon(
    person_image: UploadFile = File(..., description="Full-body photo of the person (JPG/PNG/WebP)"),
    garment_image: UploadFile = File(..., description="Garment photo (JPG/PNG/WebP)"),
    category: Literal["tops", "bottoms", "one-pieces"] = Form(...),
    garment_photo_type: Literal["model", "flat-lay"] = Form("flat-lay"),
    num_samples: int = Form(1),
    num_timesteps: int = Form(30),
    guidance_scale: float = Form(1.5),
    seed: int = Form(42),
    product_id: Optional[str] = Form(None),
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    person_bytes = await person_image.read()
    garment_bytes = await garment_image.read()

    try:
        person_pil = tryon_service.image_from_bytes(person_bytes)
        garment_pil = tryon_service.image_from_bytes(garment_bytes)
    except Exception:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid image file")

    # Save input images
    os.makedirs(settings.upload_dir, exist_ok=True)
    person_path = os.path.join(settings.upload_dir, f"{uuid.uuid4().hex}_person.png")
    garment_path = os.path.join(settings.upload_dir, f"{uuid.uuid4().hex}_garment.png")
    person_pil.save(person_path)
    garment_pil.save(garment_path)

    try:
        result_paths = tryon_service.run_tryon(
            person_image=person_pil,
            garment_image=garment_pil,
            category=category,
            garment_photo_type=garment_photo_type,
            num_samples=num_samples,
            num_timesteps=num_timesteps,
            guidance_scale=guidance_scale,
            seed=seed,
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

    now = datetime.now(timezone.utc)
    record = {
        "_id": uuid.uuid4().hex,
        "user_id": user_id,
        "person_image_url": person_path,
        "garment_image_url": garment_path,
        "result_urls": result_paths,
        "category": category,
        "product_id": product_id,
        "created_at": now,
    }
    await db["tryons"].insert_one(record)

    return TryOnOut(
        id=record["_id"],
        user_id=user_id,
        person_image_url=person_path,
        garment_image_url=garment_path,
        result_urls=result_paths,
        category=category,
        product_id=product_id,
        created_at=now,
    )


@router.get("/history", response_model=list[TryOnOut])
async def get_history(
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    cursor = db["tryons"].find({"user_id": user_id}).sort("created_at", -1)
    results = []
    async for doc in cursor:
        results.append(TryOnOut(
            id=doc["_id"],
            user_id=doc["user_id"],
            person_image_url=doc["person_image_url"],
            garment_image_url=doc["garment_image_url"],
            result_urls=doc["result_urls"],
            category=doc["category"],
            product_id=doc.get("product_id"),
            created_at=doc["created_at"],
        ))
    return results


@router.get("/image/{filename}")
async def serve_image(filename: str):
    path = os.path.join(settings.upload_dir, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")
    return FileResponse(path)
