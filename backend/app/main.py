import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from sqlalchemy import text
from backend.app.core.config import settings
from backend.app.core.database import engine, Base, AsyncSessionLocal
from backend.app.core.seed import seed_initial_models
from backend.app.api.v1.router import api_v1_router
from backend.app.providers.registry import provider_registry

# Configure logging
logging.basicConfig(
    level=logging.INFO if settings.DEBUG else logging.WARNING,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("modelflow")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure tables exist and seed initial model registry
    logger.info("Initializing ModelFlow database tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        try:
            await conn.execute(text("ALTER TABLE requests ADD COLUMN user_id VARCHAR"))
            await conn.execute(text("CREATE INDEX IF NOT EXISTS ix_requests_user_id ON requests(user_id)"))
        except Exception:
            pass  # Column already exists or table freshly created

    async with AsyncSessionLocal() as session:
        await seed_initial_models(session)

    # Provider status summary on startup
    statuses = provider_registry.get_provider_statuses()
    logger.info("=== ModelFlow Providers Status ===")
    for p in statuses.providers:
        logger.info(f"  * {p.display_name}: {p.status}")
    logger.info("==================================")

    yield

    # Shutdown: Close database engine connections cleanly
    logger.info("Shutting down ModelFlow...")
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "ModelFlow is an intelligent AI model routing platform. "
        "It routes user tasks to the most suitable free-tier or mock AI models "
        "based on task complexity, capability, quality, latency, and cost."
    ),
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(api_v1_router, prefix="/api/v1")


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to ModelFlow API - Intelligent AI Model Routing Platform",
        "docs": "/docs",
        "health": "/api/v1/health",
        "version": settings.APP_VERSION,
    }
