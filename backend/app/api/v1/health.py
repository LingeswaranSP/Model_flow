import time
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from backend.app.core.database import get_db
from backend.app.core.config import settings
from backend.app.providers.registry import provider_registry

router = APIRouter(prefix="/health", tags=["System"])


@router.get("")
async def health_check(db: AsyncSession = Depends(get_db)):
    """
    Returns service health, database connection state, and provider readiness.
    """
    db_status = "healthy"
    try:
        await db.execute(text("SELECT 1"))
    except Exception as exc:
        db_status = f"unhealthy: {str(exc)}"

    provider_statuses = provider_registry.get_provider_statuses()

    return {
        "status": "online" if db_status == "healthy" else "degraded",
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.APP_ENV,
        "database": db_status,
        "default_provider": settings.DEFAULT_PROVIDER,
        "providers_configured": sum(1 for p in provider_statuses.providers if p.is_configured),
        "total_providers": len(provider_statuses.providers),
        "timestamp": datetime.utcnow().isoformat(),
    }
