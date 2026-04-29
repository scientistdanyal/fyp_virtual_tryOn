import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.db_models import ProductDB
from app.deps import get_current_user_id
from app.models.product import ProductCreate, ProductUpdate, ProductOut

router = APIRouter(prefix="/products", tags=["products"])


def _doc_to_out(doc: ProductDB) -> ProductOut:
    return ProductOut(
        id=doc.id,
        name=doc.name,
        brand=doc.brand,
        category=doc.category,
        price=doc.price,
        description=doc.description,
        images=doc.images or [],
        sizes=doc.sizes or [],
        colors=doc.colors or [],
        tags=doc.tags or [],
        created_at=doc.created_at,
    )


@router.post("/", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def create_product(
    body: ProductCreate,
    _: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    doc = ProductDB(id=uuid.uuid4().hex, created_at=now, **body.model_dump())
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return _doc_to_out(doc)


@router.get("/", response_model=list[ProductOut])
async def list_products(
    category: str | None = Query(None),
    brand: str | None = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(ProductDB)
    if category:
        stmt = stmt.where(ProductDB.category == category)
    if brand:
        stmt = stmt.where(func.lower(ProductDB.brand).like(f"%{brand.lower()}%"))
    stmt = stmt.order_by(ProductDB.created_at.desc()).offset(offset).limit(limit)
    docs = (await db.scalars(stmt)).all()
    return [_doc_to_out(d) for d in docs]


@router.get("/{product_id}", response_model=ProductOut)
async def get_product(product_id: str, db: AsyncSession = Depends(get_db)):
    doc = await db.get(ProductDB, product_id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return _doc_to_out(doc)


@router.patch("/{product_id}", response_model=ProductOut)
async def update_product(
    product_id: str,
    body: ProductUpdate,
    _: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await db.get(ProductDB, product_id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    updates = body.model_dump(exclude_none=True)
    if updates:
        for key, value in updates.items():
            setattr(doc, key, value)
        await db.commit()
        await db.refresh(doc)
    return _doc_to_out(doc)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: str,
    _: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    doc = await db.get(ProductDB, product_id)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    await db.delete(doc)
    await db.commit()
