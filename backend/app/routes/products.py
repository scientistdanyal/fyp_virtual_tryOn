import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.database import get_db
from app.deps import get_current_user_id
from app.models.product import ProductCreate, ProductUpdate, ProductOut

router = APIRouter(prefix="/products", tags=["products"])


def _doc_to_out(doc: dict) -> ProductOut:
    return ProductOut(
        id=doc["_id"],
        name=doc["name"],
        brand=doc["brand"],
        category=doc["category"],
        price=doc["price"],
        description=doc.get("description"),
        images=doc.get("images", []),
        sizes=doc.get("sizes", []),
        colors=doc.get("colors", []),
        tags=doc.get("tags", []),
        created_at=doc["created_at"],
    )


@router.post("/", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def create_product(
    body: ProductCreate,
    _: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    doc = {"_id": uuid.uuid4().hex, "created_at": now, **body.model_dump()}
    await db["products"].insert_one(doc)
    return _doc_to_out(doc)


@router.get("/", response_model=list[ProductOut])
async def list_products(
    category: str | None = Query(None),
    brand: str | None = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    filt: dict = {}
    if category:
        filt["category"] = category
    if brand:
        filt["brand"] = {"$regex": brand, "$options": "i"}
    cursor = db["products"].find(filt).skip(offset).limit(limit).sort("created_at", -1)
    return [_doc_to_out(d) async for d in cursor]


@router.get("/{product_id}", response_model=ProductOut)
async def get_product(product_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    doc = await db["products"].find_one({"_id": product_id})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return _doc_to_out(doc)


@router.patch("/{product_id}", response_model=ProductOut)
async def update_product(
    product_id: str,
    body: ProductUpdate,
    _: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    doc = await db["products"].find_one({"_id": product_id})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    updates = body.model_dump(exclude_none=True)
    if updates:
        await db["products"].update_one({"_id": product_id}, {"$set": updates})
    doc = await db["products"].find_one({"_id": product_id})
    return _doc_to_out(doc)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: str,
    _: str = Depends(get_current_user_id),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    result = await db["products"].delete_one({"_id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
