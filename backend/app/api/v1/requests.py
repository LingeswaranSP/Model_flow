from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from backend.app.core.database import get_db
from backend.app.models.routing_request import RoutingRequestRecord

router = APIRouter(prefix="/requests", tags=["Request History"])


@router.get("")
async def get_requests(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    task_type: Optional[str] = Query(None),
    complexity: Optional[str] = Query(None),
    provider: Optional[str] = Query(None),
    fallback_only: bool = Query(False),
    db: AsyncSession = Depends(get_db)
):
    """
    Returns historical routing requests with metrics, decisions, and outcomes.
    """
    query = select(RoutingRequestRecord)

    if task_type:
        query = query.where(RoutingRequestRecord.task_type == task_type.lower().strip())
    if complexity:
        query = query.where(RoutingRequestRecord.complexity == complexity.lower().strip())
    if provider:
        query = query.where(RoutingRequestRecord.actual_provider == provider.lower().strip())
    if fallback_only:
        query = query.where(RoutingRequestRecord.fallback_used == True)

    query = query.order_by(desc(RoutingRequestRecord.created_at)).offset(offset).limit(limit)

    result = await db.execute(query)
    records = result.scalars().all()

    items = []
    for r in records:
        items.append({
            "id": r.id,
            "prompt": r.prompt,
            "prompt_preview": r.prompt[:100] + ("..." if len(r.prompt) > 100 else ""),
            "response": r.response,
            "response_preview": (r.response[:120] + "...") if r.response else "",
            "task_type": r.task_type,
            "complexity": r.complexity,
            "complexity_score": r.complexity_score,
            "selected_model": r.selected_model,
            "selected_provider": r.selected_provider,
            "fallback_used": r.fallback_used,
            "fallback_reason": r.fallback_reason,
            "actual_provider": r.actual_provider,
            "actual_model": r.actual_model,
            "input_tokens": r.input_tokens,
            "output_tokens": r.output_tokens,
            "provider_cost": r.provider_cost,
            "estimated_cost": r.estimated_cost,
            "latency_ms": r.latency_ms,
            "latency_is_simulated": r.latency_is_simulated,
            "status": r.status,
            "decision_reason": r.decision_reason,
            "candidate_evaluations": r.candidate_evaluations,
            "created_at": r.created_at.isoformat(),
        })

    return {
        "items": items,
        "count": len(items),
        "limit": limit,
        "offset": offset
    }


@router.get("/{request_id}")
async def get_request_by_id(
    request_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Returns detailed inspection data for an individual routing request.
    """
    result = await db.execute(
        select(RoutingRequestRecord).where(RoutingRequestRecord.id == request_id)
    )
    record = result.scalars().first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Request '{request_id}' not found."
        )

    return {
        "id": record.id,
        "prompt": record.prompt,
        "response": record.response,
        "task_type": record.task_type,
        "complexity": record.complexity,
        "complexity_score": record.complexity_score,
        "selected_model": record.selected_model,
        "selected_provider": record.selected_provider,
        "fallback_used": record.fallback_used,
        "fallback_reason": record.fallback_reason,
        "actual_provider": record.actual_provider,
        "actual_model": record.actual_model,
        "input_tokens": record.input_tokens,
        "output_tokens": record.output_tokens,
        "provider_cost": record.provider_cost,
        "estimated_cost": record.estimated_cost,
        "latency_ms": record.latency_ms,
        "latency_is_simulated": record.latency_is_simulated,
        "status": record.status,
        "decision_reason": record.decision_reason,
        "candidate_evaluations": record.candidate_evaluations,
        "created_at": record.created_at.isoformat(),
    }
