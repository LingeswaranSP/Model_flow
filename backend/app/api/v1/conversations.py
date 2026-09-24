from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, delete, func

from backend.app.core.database import get_db
from backend.app.models.conversation import ConversationRecord
from backend.app.models.routing_request import RoutingRequestRecord
from backend.app.models.user import UserRecord
from backend.app.core.security import get_current_user
from backend.app.schemas.conversation import (
    ConversationCreate,
    ConversationUpdate,
    ConversationSummary,
    ConversationListResponse,
    ConversationDetail,
)

router = APIRouter(prefix="/conversations", tags=["Conversations"])


@router.get("", response_model=ConversationListResponse)
async def list_conversations(
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Returns list of all conversation sessions for the current user or guest session,
    ordered by most recently active.
    """
    query = select(ConversationRecord)
    if current_user:
        query = query.where(ConversationRecord.user_id == current_user.id)
    else:
        query = query.where(ConversationRecord.user_id.is_(None))

    query = query.order_by(desc(ConversationRecord.updated_at))
    res = await db.execute(query)
    conversations = res.scalars().all()

    items: List[ConversationSummary] = []
    for conv in conversations:
        # Get count and latest turn info
        turns_res = await db.execute(
            select(RoutingRequestRecord)
            .where(RoutingRequestRecord.conversation_id == conv.id)
            .order_by(desc(RoutingRequestRecord.created_at))
        )
        turns = turns_res.scalars().all()
        msg_count = len(turns)
        latest_turn = turns[0] if turns else None

        items.append(
            ConversationSummary(
                id=conv.id,
                user_id=conv.user_id,
                title=conv.title,
                message_count=msg_count,
                last_prompt=latest_turn.prompt if latest_turn else None,
                last_response=latest_turn.response if latest_turn else None,
                actual_model=latest_turn.actual_model if latest_turn else None,
                actual_provider=latest_turn.actual_provider if latest_turn else None,
                created_at=conv.created_at,
                updated_at=conv.updated_at,
            )
        )

    return ConversationListResponse(items=items, total=len(items))


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_conversation(
    req: ConversationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """Creates a new empty conversation session."""
    user_id = current_user.id if current_user else None
    conv = ConversationRecord(
        user_id=user_id,
        title=req.title or "New Chat",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(conv)
    await db.commit()
    await db.refresh(conv)
    return {"id": conv.id, "title": conv.title, "created_at": conv.created_at}


@router.get("/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Returns full details and all chronological turns for a specific conversation session.
    """
    conv_res = await db.execute(
        select(ConversationRecord).where(ConversationRecord.id == conversation_id)
    )
    conv = conv_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Security check: If authenticated, verify ownership
    if current_user and conv.user_id and conv.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this conversation")

    turns_res = await db.execute(
        select(RoutingRequestRecord)
        .where(RoutingRequestRecord.conversation_id == conversation_id)
        .order_by(RoutingRequestRecord.created_at.asc())
    )
    turns = turns_res.scalars().all()

    turn_dicts = []
    for t in turns:
        turn_dicts.append({
            "request_id": t.id,
            "conversation_id": t.conversation_id,
            "prompt": t.prompt,
            "response": t.response or "",
            "task_analysis": {
                "task_type": t.task_type,
                "complexity": t.complexity,
                "complexity_score": t.complexity_score or 0.5,
                "quality_requirement": 0.8,
                "speed_requirement": 0.8,
                "cost_sensitivity": 0.8,
                "required_capabilities": [t.task_type],
                "rationale": t.decision_reason or "Loaded from conversation record.",
            },
            "selected_model": t.selected_model,
            "selected_provider": t.selected_provider,
            "fallback_used": t.fallback_used,
            "fallback_reason": t.fallback_reason,
            "actual_provider": t.actual_provider,
            "actual_model": t.actual_model,
            "provider_cost": t.provider_cost,
            "provider_cost_label": "$0.00 (Free Tier)",
            "estimated_standard_cost": t.estimated_cost,
            "cost_savings": max(0.0, t.estimated_cost - t.provider_cost),
            "latency_ms": t.latency_ms,
            "latency_is_simulated": t.latency_is_simulated,
            "input_tokens": t.input_tokens,
            "output_tokens": t.output_tokens,
            "decision_reason": t.decision_reason or "",
            "candidate_evaluations": t.candidate_evaluations or [],
            "status": t.status,
            "created_at": t.created_at.isoformat() if t.created_at else None,
        })

    return {
        "id": conv.id,
        "title": conv.title,
        "created_at": conv.created_at.isoformat() if conv.created_at else None,
        "updated_at": conv.updated_at.isoformat() if conv.updated_at else None,
        "turns": turn_dicts,
    }


@router.patch("/{conversation_id}")
async def update_conversation(
    conversation_id: str,
    req: ConversationUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """Renames a conversation session."""
    conv_res = await db.execute(
        select(ConversationRecord).where(ConversationRecord.id == conversation_id)
    )
    conv = conv_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if current_user and conv.user_id and conv.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this conversation")

    conv.title = req.title.strip()
    conv.updated_at = datetime.utcnow()
    await db.commit()
    return {"id": conv.id, "title": conv.title, "updated_at": conv.updated_at}


@router.delete("/{conversation_id}", status_code=status.HTTP_200_OK)
async def delete_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """Deletes a conversation session and all its message turns."""
    conv_res = await db.execute(
        select(ConversationRecord).where(ConversationRecord.id == conversation_id)
    )
    conv = conv_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if current_user and conv.user_id and conv.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this conversation")

    # Delete all turns belonging to this conversation
    await db.execute(
        delete(RoutingRequestRecord).where(RoutingRequestRecord.conversation_id == conversation_id)
    )
    await db.delete(conv)
    await db.commit()

    return {"message": "Conversation deleted successfully", "id": conversation_id}
