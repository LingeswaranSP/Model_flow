from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.core.database import get_db
from backend.app.schemas.routing import RouteRequest, RouteResponse, AnalyzeTaskRequest, TaskAnalysis
from backend.app.services.orchestrator import orchestrator
from backend.app.services.task_analyzer import task_analyzer
from backend.app.models.user import UserRecord
from backend.app.core.security import get_current_user

router = APIRouter(tags=["Routing"])


@router.post("/route", response_model=RouteResponse, status_code=status.HTTP_200_OK)
async def route_task(
    request: RouteRequest,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Core ModelFlow pipeline:
    Analyzes task complexity -> Scores models -> Selects optimal free/mock AI model -> Generates response with fallback.
    Associates request with authenticated user if present.
    """
    try:
        user_id = current_user.id if current_user else None
        response = await orchestrator.execute_request(request, db, user_id=user_id)
        return response
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"ModelFlow routing execution failed: {str(exc)}"
        )


@router.post("/tasks/analyze", response_model=TaskAnalysis)
async def preview_task_analysis(request: AnalyzeTaskRequest):
    """
    Analyzes a prompt and returns its detected task type, complexity, requirements, and rationale without executing generation.
    """
    return task_analyzer.analyze(request.prompt)
