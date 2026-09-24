from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from backend.app.core.database import get_db
from backend.app.models.routing_request import RoutingRequestRecord
from backend.app.models.user import UserRecord
from backend.app.core.security import get_current_user

router = APIRouter(prefix="/requests", tags=["Request History"])


class UpdateRequestPrompt(BaseModel):
    prompt: str


@router.get("")
async def get_requests(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    task_type: Optional[str] = Query(None),
    complexity: Optional[str] = Query(None),
    provider: Optional[str] = Query(None),
    fallback_only: bool = Query(False),
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Returns historical routing requests with metrics, decisions, and outcomes.
    Scoped strictly to the authenticated user account or guest session.
    """
    query = select(RoutingRequestRecord)

    # Account-specific scoping:
    if current_user:
        query = query.where(RoutingRequestRecord.user_id == current_user.id)
    else:
        query = query.where(RoutingRequestRecord.user_id.is_(None))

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
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Returns detailed inspection data for an individual routing request.
    Verifies ownership if request belongs to an authenticated user.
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

    # Scoping check
    if record.user_id:
        if not current_user or current_user.id != record.user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to access this chat."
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


@router.delete("/{request_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_request(
    request_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Deletes a conversation from history. Verifies that user owns the chat.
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

    if record.user_id:
        if not current_user or current_user.id != record.user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to delete this chat."
            )

    await db.delete(record)
    await db.commit()
    return None


@router.patch("/{request_id}")
async def update_request_prompt(
    request_id: str,
    payload: UpdateRequestPrompt,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Renames a conversation title in history. Verifies ownership.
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

    if record.user_id:
        if not current_user or current_user.id != record.user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to rename this chat."
            )

    record.prompt = payload.prompt.strip()
    await db.commit()
    await db.refresh(record)
    return {"id": record.id, "prompt": record.prompt}
