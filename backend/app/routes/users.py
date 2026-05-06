from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.db_models import TryOnDB, UserDB, WardrobeItemDB
from app.deps import get_current_user_id
from app.models.user import UserOut, UserUpdate

router = APIRouter(prefix="/users", tags=["users"])


def _doc_to_out(doc: UserDB) -> UserOut:
    return UserOut(
        id=doc.id,
        name=doc.name,
        email=doc.email,
        avatar_url=doc.avatar_url,
        measurements=doc.measurements,
        style_tags=doc.style_tags or [],
        privacy_settings=doc.privacy_settings or {},
        notification_settings=doc.notification_settings or {},
        is_premium=doc.is_premium,
        created_at=doc.created_at,
    )


@router.get("/me", response_model=UserOut)
async def get_me(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await db.get(UserDB, user_id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return _doc_to_out(doc)


@router.patch("/me", response_model=UserOut)
async def update_me(
    body: UserUpdate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    updates = body.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update")

    updates["updated_at"] = datetime.now(timezone.utc)
    if "measurements" in updates and updates["measurements"] is not None:
        updates["measurements"] = updates["measurements"].model_dump() if hasattr(updates["measurements"], "model_dump") else updates["measurements"]

    doc = await db.get(UserDB, user_id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    for key, value in updates.items():
        setattr(doc, key, value)
    await db.commit()
    await db.refresh(doc)
    return _doc_to_out(doc)


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_me(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    user = await db.get(UserDB, user_id)
    if user:
        await db.delete(user)
    await db.execute(delete(WardrobeItemDB).where(WardrobeItemDB.user_id == user_id))
    await db.execute(delete(TryOnDB).where(TryOnDB.user_id == user_id))
    await db.commit()
