import uuid
import os
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File, Form
from fastapi.responses import FileResponse
from typing import Literal, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.db_models import ProductDB, TryOnDB, UserGarmentPhotoDB, WardrobeItemDB
from app.deps import get_current_user_id
from app.models.garment_photo import GarmentPhotoOut
from app.models.tryon import TryOnOut
from app.services import tryon_service
from app.services.upload_access import user_may_access_upload
from app.config import settings

router = APIRouter(prefix="/tryon", tags=["tryon"])


def _safe_int(value, default: int) -> int:
    try:
        return int(value)
    except Exception:
        return default


@router.post("/", response_model=TryOnOut, status_code=status.HTTP_201_CREATED)
async def run_tryon(
    person_image: UploadFile = File(..., description="Full-body photo of the person (JPG/PNG/WebP)"),
    garment_image: UploadFile | None = File(None, description="Garment photo (JPG/PNG/WebP)"),
    category: Literal["tops", "bottoms", "one-pieces"] = Form(...),
    garment_photo_type: Literal["model", "flat-lay"] = Form("flat-lay"),
    num_samples: int = Form(1),
    num_timesteps: int = Form(_safe_int(getattr(settings, "tryon_default_timesteps", 12), 12)),
    guidance_scale: float = Form(1.5),
    seed: int = Form(42),
    product_id: Optional[str] = Form(None),
    garment_photo_id: Optional[str] = Form(None),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    person_bytes = await person_image.read()

    try:
        person_pil = tryon_service.image_from_bytes(person_bytes)
    except Exception:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid person image file")

    os.makedirs(settings.upload_dir, exist_ok=True)
    person_path = os.path.join(settings.upload_dir, f"{uuid.uuid4().hex}_person.png")
    person_pil.save(person_path)

    garment_pil = None
    garment_path: str | None = None
    if garment_image is not None:
        garment_bytes = await garment_image.read()
        try:
            garment_pil = tryon_service.image_from_bytes(garment_bytes)
        except Exception:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid garment image file")
        garment_path = os.path.join(settings.upload_dir, f"{uuid.uuid4().hex}_garment.png")
        garment_pil.save(garment_path)
    elif garment_photo_id:
        saved = await db.get(UserGarmentPhotoDB, garment_photo_id)
        if not saved or saved.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to use this garment photo")
        reuse_path = saved.image_url
        if not os.path.isfile(reuse_path):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved garment photo not found")
        try:
            with open(reuse_path, "rb") as fp:
                garment_pil = tryon_service.image_from_bytes(fp.read())
        except Exception:
            raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Saved garment photo is invalid")
        garment_path = reuse_path
    else:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Either garment_image or garment_photo_id is required",
        )

    # CPU-safe inference profile to avoid extremely long request times.
    runtime_device = tryon_service.get_runtime_device()
    if runtime_device == "cpu":
        cpu_default = _safe_int(getattr(settings, "tryon_cpu_default_timesteps", 8), 8)
        cpu_max = _safe_int(getattr(settings, "tryon_cpu_max_timesteps", 12), 12)
        if num_timesteps <= 0:
            num_timesteps = cpu_default
        num_timesteps = min(num_timesteps, cpu_max)
        num_samples = 1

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
    record = TryOnDB(
        id=uuid.uuid4().hex,
        user_id=user_id,
        person_image_url=person_path,
        garment_image_url=garment_path,
        result_urls=result_paths,
        category=category,
        product_id=product_id,
        created_at=now,
    )
    db.add(record)

    prod: ProductDB | None = None
    if product_id:
        prod = await db.get(ProductDB, product_id)
    result_path = result_paths[0] if result_paths else None
    wname = prod.name if prod else "Try-on look"
    wardrobe_item = WardrobeItemDB(
        id=uuid.uuid4().hex,
        user_id=user_id,
        added_at=now,
        name=wname,
        brand=prod.brand if prod else None,
        category=category,
        color=None,
        size=(prod.sizes[0] if prod and prod.sizes else None),
        image_url=result_path,
        product_id=product_id,
        tags=["try-on", "preview"],
    )
    db.add(wardrobe_item)
    await db.commit()

    return TryOnOut(
        id=record.id,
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
    db: AsyncSession = Depends(get_db),
):
    stmt = select(TryOnDB).where(TryOnDB.user_id == user_id).order_by(TryOnDB.created_at.desc())
    docs = (await db.scalars(stmt)).all()
    return [
        TryOnOut(
            id=doc.id,
            user_id=doc.user_id,
            person_image_url=doc.person_image_url,
            garment_image_url=doc.garment_image_url,
            result_urls=doc.result_urls or [],
            category=doc.category,
            product_id=doc.product_id,
            created_at=doc.created_at,
        )
        for doc in docs
    ]


@router.get("/image/{filename}")
async def serve_image(
    filename: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    path = os.path.join(settings.upload_dir, os.path.basename(filename))
    if not await user_may_access_upload(db, user_id, filename):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to access this image")
    if not os.path.isfile(path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")
    return FileResponse(path)


def _garment_photo_out(doc: UserGarmentPhotoDB) -> GarmentPhotoOut:
    return GarmentPhotoOut(
        id=doc.id,
        user_id=doc.user_id,
        image_url=doc.image_url,
        category=doc.category,
        name=doc.name,
        created_at=doc.created_at,
    )


@router.get("/garment-photos", response_model=list[GarmentPhotoOut])
async def list_garment_photos(
    category: Optional[Literal["tops", "bottoms", "one-pieces"]] = None,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(UserGarmentPhotoDB).where(UserGarmentPhotoDB.user_id == user_id)
    if category:
        stmt = stmt.where(UserGarmentPhotoDB.category == category)
    stmt = stmt.order_by(UserGarmentPhotoDB.created_at.desc())
    docs = (await db.scalars(stmt)).all()
    return [_garment_photo_out(doc) for doc in docs]


@router.post("/garment-photos", response_model=GarmentPhotoOut, status_code=status.HTTP_201_CREATED)
async def upload_garment_photo(
    image: UploadFile = File(..., description="Garment photo (JPG/PNG/WebP)"),
    category: Optional[Literal["tops", "bottoms", "one-pieces"]] = Form(None),
    name: Optional[str] = Form(None),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    image_bytes = await image.read()
    try:
        garment_pil = tryon_service.image_from_bytes(image_bytes)
    except Exception:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid garment image file")

    os.makedirs(settings.upload_dir, exist_ok=True)
    image_path = os.path.join(settings.upload_dir, f"{uuid.uuid4().hex}_garment_saved.png")
    garment_pil.save(image_path)

    now = datetime.now(timezone.utc)
    record = UserGarmentPhotoDB(
        id=uuid.uuid4().hex,
        user_id=user_id,
        image_url=image_path,
        category=category,
        name=name or image.filename,
        created_at=now,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return _garment_photo_out(record)


@router.delete("/garment-photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_garment_photo(
    photo_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    record = await db.get(UserGarmentPhotoDB, photo_id)
    if not record or record.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Garment photo not found")

    image_path = record.image_url
    await db.delete(record)
    await db.commit()

    if image_path and os.path.isfile(image_path):
        try:
            os.remove(image_path)
        except OSError:
            pass
