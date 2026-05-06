import os
import subprocess
from collections.abc import AsyncGenerator

from sqlalchemy.engine.url import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import settings
from app.db_models import Base


def ensure_postgres_database_exists(database_url: str) -> None:
    """Create the target database if missing (connects via local `createdb`)."""
    if not database_url.startswith("postgresql"):
        return
    normalized = database_url.replace("postgresql+asyncpg://", "postgresql://", 1)
    try:
        url = make_url(normalized)
    except Exception:
        return
    name = url.database
    if not name or name == "postgres":
        return
    env = os.environ.copy()
    if url.password is not None:
        env["PGPASSWORD"] = str(url.password)
    host = url.host or "localhost"
    port = str(url.port or 5432)
    user = url.username or "postgres"
    r = subprocess.run(
        ["createdb", "-h", host, "-p", port, "-U", user, name],
        env=env,
        capture_output=True,
        text=True,
    )
    if r.returncode == 0:
        return
    err = (r.stderr or "") + (r.stdout or "")
    if "already exists" in err.lower():
        return
    raise RuntimeError(
        f"Could not create database {name!r}: {err.strip() or r.returncode}"
    )


engine = create_async_engine(settings.database_url, future=True)
SessionLocal = async_sessionmaker(bind=engine, autoflush=False, expire_on_commit=False, class_=AsyncSession)


async def init_db():
    ensure_postgres_database_exists(settings.database_url)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with SessionLocal() as session:
        yield session


async def close_db():
    await engine.dispose()
