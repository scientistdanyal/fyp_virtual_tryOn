from sqlalchemy import Boolean, DateTime, Float, ForeignKey, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.types import JSON


def _json_type():
    # Keep tests portable on SQLite while using JSONB on PostgreSQL.
    return JSON().with_variant(JSONB, "postgresql")


class Base(DeclarativeBase):
    pass


class UserDB(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    avatar_url: Mapped[str | None] = mapped_column(String(10000), nullable=True)
    measurements: Mapped[dict | None] = mapped_column(_json_type(), nullable=True)
    style_tags: Mapped[list[str]] = mapped_column(_json_type(), nullable=False, default=list)
    privacy_settings: Mapped[dict] = mapped_column(_json_type(), nullable=False, default=dict)
    notification_settings: Mapped[dict] = mapped_column(_json_type(), nullable=False, default=dict)
    is_premium: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), nullable=False)
    updated_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), nullable=False)


class ProductDB(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    brand: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    price: Mapped[float] = mapped_column(Float, nullable=False)
    description: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    images: Mapped[list[str]] = mapped_column(_json_type(), nullable=False, default=list)
    sizes: Mapped[list[str]] = mapped_column(_json_type(), nullable=False, default=list)
    colors: Mapped[list[dict]] = mapped_column(_json_type(), nullable=False, default=list)
    tags: Mapped[list[str]] = mapped_column(_json_type(), nullable=False, default=list)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)


class WardrobeItemDB(Base):
    __tablename__ = "wardrobe_items"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    brand: Mapped[str | None] = mapped_column(String(80), nullable=True)
    category: Mapped[str | None] = mapped_column(String(40), nullable=True)
    color: Mapped[str | None] = mapped_column(String(40), nullable=True)
    size: Mapped[str | None] = mapped_column(String(30), nullable=True)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    product_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    tags: Mapped[list[str]] = mapped_column(_json_type(), nullable=False, default=list)
    added_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)


class UserGarmentPhotoDB(Base):
    __tablename__ = "user_garment_photos"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    category: Mapped[str | None] = mapped_column(String(40), nullable=True, index=True)
    name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)


class TryOnDB(Base):
    __tablename__ = "tryons"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    person_image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    garment_image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    result_urls: Mapped[list[str]] = mapped_column(_json_type(), nullable=False, default=list)
    category: Mapped[str] = mapped_column(String(40), nullable=False)
    product_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
