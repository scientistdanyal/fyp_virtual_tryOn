import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.db_models import UserDB
from app.models.user import UserCreate, UserLogin, UserOut, TokenOut
from app.services.auth_service import hash_password, verify_password, create_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
async def signup(body: UserCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.scalar(select(UserDB).where(UserDB.email == body.email))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    now = datetime.now(timezone.utc)
    user_id = uuid.uuid4().hex
    user = UserDB(
        id=user_id,
        name=body.name,
        email=body.email,
        password_hash=hash_password(body.password),
        avatar_url=None,
        measurements=None,
        style_tags=[],
        privacy_settings={},
        notification_settings={},
        is_premium=False,
        created_at=now,
        updated_at=now,
    )
    db.add(user)
    await db.commit()

    token = create_token(user_id)
    user_out = UserOut(
        id=user_id, name=user.name, email=user.email,
        avatar_url=None, measurements=None, style_tags=[],
        privacy_settings={},
        notification_settings={},
        is_premium=False, created_at=now,
    )
    return TokenOut(access_token=token, user=user_out)


@router.post("/login", response_model=TokenOut)
async def login(body: UserLogin, db: AsyncSession = Depends(get_db)):
    user = await db.scalar(select(UserDB).where(UserDB.email == body.email))
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_token(user.id)
    user_out = UserOut(
        id=user.id, name=user.name, email=user.email,
        avatar_url=user.avatar_url,
        measurements=user.measurements,
        style_tags=user.style_tags or [],
        privacy_settings=user.privacy_settings or {},
        notification_settings=user.notification_settings or {},
        is_premium=user.is_premium,
        created_at=user.created_at,
    )
    return TokenOut(access_token=token, user=user_out)
