"""Verify that an authenticated user may read a file stored under upload_dir."""

import os
from sqlalchemy import cast, or_, select, String
from sqlalchemy.ext.asyncio import AsyncSession

from app.db_models import TryOnDB, UserGarmentPhotoDB, WardrobeItemDB


def _safe_filename(filename: str) -> str | None:
    base = os.path.basename(filename)
    if not base or base in (".", "..") or "/" in filename or "\\" in filename:
        return None
    return base


async def user_may_access_upload(
    db: AsyncSession, user_id: str, filename: str
) -> bool:
    fname = _safe_filename(filename)
    if not fname:
        return False

    pattern = f"%{fname}%"

    row = await db.scalar(
        select(TryOnDB.id)
        .where(
            TryOnDB.user_id == user_id,
            or_(
                TryOnDB.person_image_url.like(pattern),
                TryOnDB.garment_image_url.like(pattern),
                cast(TryOnDB.result_urls, String).like(pattern),
            ),
        )
        .limit(1)
    )
    if row is not None:
        return True

    row = await db.scalar(
        select(WardrobeItemDB.id)
        .where(
            WardrobeItemDB.user_id == user_id,
            WardrobeItemDB.image_url.isnot(None),
            WardrobeItemDB.image_url.like(pattern),
        )
        .limit(1)
    )
    if row is not None:
        return True

    row = await db.scalar(
        select(UserGarmentPhotoDB.id)
        .where(
            UserGarmentPhotoDB.user_id == user_id,
            UserGarmentPhotoDB.image_url.like(pattern),
        )
        .limit(1)
    )
    return row is not None
