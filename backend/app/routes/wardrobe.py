import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.db_models import WardrobeItemDB
from app.deps import get_current_user_id
from app.models.wardrobe import WardrobeItemCreate, WardrobeItemUpdate, WardrobeItemOut, WardrobeOut

router = APIRouter(prefix="/wardrobe", tags=["wardrobe"])


def _item_doc_to_out(item: WardrobeItemDB) -> WardrobeItemOut:
    return WardrobeItemOut(
        id=item.id,
        name=item.name,
        brand=item.brand,
        category=item.category,
        color=item.color,
        size=item.size,
        image_url=item.image_url,
        product_id=item.product_id,
        tags=item.tags or [],
        added_at=item.added_at,
    )


@router.get("/", response_model=WardrobeOut)
async def get_wardrobe(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(WardrobeItemDB).where(WardrobeItemDB.user_id == user_id).order_by(WardrobeItemDB.added_at.desc())
    rows = (await db.scalars(stmt)).all()
    items = [_item_doc_to_out(i) for i in rows]
    return WardrobeOut(user_id=user_id, items=items, total=len(items))


@router.post("/items", response_model=WardrobeItemOut, status_code=status.HTTP_201_CREATED)
async def add_item(
    body: WardrobeItemCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    item = WardrobeItemDB(
        id=uuid.uuid4().hex,
        user_id=user_id,
        added_at=datetime.now(timezone.utc),
        **body.model_dump(),
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return _item_doc_to_out(item)


@router.patch("/items/{item_id}", response_model=WardrobeItemOut)
async def update_item(
    item_id: str,
    body: WardrobeItemUpdate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await db.scalar(select(WardrobeItemDB).where(WardrobeItemDB.id == item_id, WardrobeItemDB.user_id == user_id))
    if doc is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")

    updates = body.model_dump(exclude_none=True)
    for key, value in updates.items():
        setattr(doc, key, value)
    await db.commit()
    await db.refresh(doc)
    return _item_doc_to_out(doc)


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_item(
    item_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await db.scalar(select(WardrobeItemDB).where(WardrobeItemDB.id == item_id, WardrobeItemDB.user_id == user_id))
    if doc is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    await db.delete(doc)
    await db.commit()
