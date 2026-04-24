import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.database import get_db
from app.deps import get_current_user_id
from app.models.wardrobe import WardrobeItemCreate, WardrobeItemUpdate, WardrobeItemOut, WardrobeOut

router = APIRouter(prefix="/wardrobe", tags=["wardrobe"])


def _item_doc_to_out(item: dict) -> WardrobeItemOut:
    return WardrobeItemOut(
        id=item["id"],
        name=item["name"],
        brand=item.get("brand"),
        category=item.get("category"),
        color=item.get("color"),
        size=item.get("size"),
        image_url=item.get("image_url"),
        product_id=item.get("product_id"),
        tags=item.get("tags", []),
        added_at=item["added_at"],
    )


@router.get("/", response_model=WardrobeOut)
async def get_wardrobe(
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    doc = await db["wardrobe"].find_one({"user_id": user_id})
    if not doc:
        return WardrobeOut(user_id=user_id, items=[], total=0)
    items = [_item_doc_to_out(i) for i in doc.get("items", [])]
    return WardrobeOut(user_id=user_id, items=items, total=len(items))


@router.post("/items", response_model=WardrobeItemOut, status_code=status.HTTP_201_CREATED)
async def add_item(
    body: WardrobeItemCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    item = {"id": uuid.uuid4().hex, "added_at": datetime.now(timezone.utc), **body.model_dump()}
    await db["wardrobe"].update_one(
        {"user_id": user_id},
        {"$push": {"items": item}, "$setOnInsert": {"user_id": user_id}},
        upsert=True,
    )
    return _item_doc_to_out(item)


@router.patch("/items/{item_id}", response_model=WardrobeItemOut)
async def update_item(
    item_id: str,
    body: WardrobeItemUpdate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    doc = await db["wardrobe"].find_one({"user_id": user_id, "items.id": item_id})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")

    updates = body.model_dump(exclude_none=True)
    set_fields = {f"items.$.{k}": v for k, v in updates.items()}
    await db["wardrobe"].update_one({"user_id": user_id, "items.id": item_id}, {"$set": set_fields})

    doc = await db["wardrobe"].find_one({"user_id": user_id})
    item = next(i for i in doc["items"] if i["id"] == item_id)
    return _item_doc_to_out(item)


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_item(
    item_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    result = await db["wardrobe"].update_one(
        {"user_id": user_id},
        {"$pull": {"items": {"id": item_id}}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
