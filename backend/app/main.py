from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import close_db, init_db
from app.routes import auth, users, products, wardrobe, tryon
from app.services.tryon_service import preload_pipeline
import asyncio


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await asyncio.to_thread(preload_pipeline)
    yield
    await close_db()


app = FastAPI(
    title="Fitmirror API",
    description="Virtual try-on backend — Fitmirror Engine v1.5",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(wardrobe.router)
app.include_router(tryon.router)


@app.get("/health", tags=["health"])
async def health():
    return {"status": "ok"}
