from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.app.core.database import get_db
from backend.app.models.model_registry import ModelRecord
from backend.app.schemas.model_registry import ModelResponse

router = APIRouter(prefix="/models", tags=["Model Registry"])


@router.get("", response_model=List[ModelResponse])
async def list_models(
    provider: Optional[str] = Query(None, description="Filter by provider (e.g. groq, gemini, openrouter, mock)"),
    active_only: bool = Query(True, description="Only return active models"),
    db: AsyncSession = Depends(get_db)
):
    """
    Lists all models in the ModelFlow registry with their quality, speed, cost scores and capabilities.
    """
    query = select(ModelRecord)
    if active_only:
        query = query.where(ModelRecord.is_active == True)
    if provider:
        query = query.where(ModelRecord.provider == provider.lower().strip())

    result = await db.execute(query.order_by(ModelRecord.provider, ModelRecord.quality_score.desc()))
    models = result.scalars().all()
    return list(models)
