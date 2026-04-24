from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.database import get_db
from app.deps import get_current_user_id
from app.models.user import UserOut, UserUpdate

router = APIRouter(prefix="/users", tags=["users"])


def _doc_to_out(doc: dict) -> UserOut:
    return UserOut(
        id=doc["_id"],
        name=doc["name"],
        email=doc["email"],
        avatar_url=doc.get("avatar_url"),
        measurements=doc.get("measurements"),
        style_tags=doc.get("style_tags", []),
        is_premium=doc.get("is_premium", False),
        created_at=doc["created_at"],
    )


@router.get("/me", response_model=UserOut)
async def get_me(
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    doc = await db["users"].find_one({"_id": user_id})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return _doc_to_out(doc)


@router.patch("/me", response_model=UserOut)
async def update_me(
    body: UserUpdate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    updates = body.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update")

    updates["updated_at"] = datetime.now(timezone.utc)
    if "measurements" in updates and updates["measurements"] is not None:
        updates["measurements"] = updates["measurements"].model_dump() if hasattr(updates["measurements"], "model_dump") else updates["measurements"]

    await db["users"].update_one({"_id": user_id}, {"$set": updates})
    doc = await db["users"].find_one({"_id": user_id})
    return _doc_to_out(doc)


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_me(
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    await db["users"].delete_one({"_id": user_id})
    await db["wardrobe"].delete_one({"user_id": user_id})
    await db["tryons"].delete_many({"user_id": user_id})
