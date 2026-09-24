from collections import defaultdict
from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from backend.app.core.database import get_db
from backend.app.models.routing_request import RoutingRequestRecord
from backend.app.models.user import UserRecord
from backend.app.core.security import get_current_user
from backend.app.schemas.analytics import AnalyticsOverview

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("", response_model=AnalyticsOverview)
async def get_analytics(
    db: AsyncSession = Depends(get_db),
    current_user: Optional[UserRecord] = Depends(get_current_user),
):
    """
    Computes aggregate metrics from actual request data in the database:
    Cost savings, average latency, complexity breakdowns, provider distribution, and timeline.
    Scoped specifically to the authenticated user account or guest session.
    """
    query = select(RoutingRequestRecord)
    if current_user:
        query = query.where(RoutingRequestRecord.user_id == current_user.id)
    else:
        query = query.where(RoutingRequestRecord.user_id.is_(None))

    result = await db.execute(query)
    records = result.scalars().all()

    total_requests = len(records)
    if total_requests == 0:
        return AnalyticsOverview(
            total_requests=0,
            average_latency_ms=0.0,
            total_estimated_cost_saved=0.0,
            fallback_rate_pct=0.0,
            complexity_breakdown={"low": 0, "medium": 0, "high": 0},
            provider_distribution={},
            model_distribution={},
            latency_by_model={},
            recent_activity_timeline=[],
        )

    total_latency = 0.0
    total_cost_saved = 0.0
    fallbacks_count = 0
    complexity_counts = defaultdict(int)
    provider_counts = defaultdict(int)
    model_counts = defaultdict(int)
    model_latencies = defaultdict(list)
    timeline_map = defaultdict(lambda: {"count": 0, "cost_saved": 0.0})

    for r in records:
        total_latency += r.latency_ms
        # All cost saved vs commercial benchmark
        saved = max(0.0, (r.estimated_cost or 0.0) - (r.provider_cost or 0.0))
        total_cost_saved += saved

        if r.fallback_used:
            fallbacks_count += 1

        complexity_counts[r.complexity] += 1
        provider_counts[r.actual_provider] += 1
        model_counts[r.actual_model] += 1
        model_latencies[r.actual_model].append(r.latency_ms)

        day_str = r.created_at.strftime("%Y-%m-%d")
        timeline_map[day_str]["count"] += 1
        timeline_map[day_str]["cost_saved"] += saved

    avg_latency = round(total_latency / total_requests, 2)
    fallback_pct = round((fallbacks_count / total_requests) * 100.0, 1)

    latency_by_model = {
        model: round(sum(lats) / len(lats), 2)
        for model, lats in model_latencies.items()
    }

    recent_activity_timeline = [
        {"date": date, "requests": data["count"], "cost_saved": round(data["cost_saved"], 4)}
        for date, data in sorted(timeline_map.items())[-14:]
    ]

    return AnalyticsOverview(
        total_requests=total_requests,
        average_latency_ms=avg_latency,
        total_estimated_cost_saved=round(total_cost_saved, 4),
        fallback_rate_pct=fallback_pct,
        complexity_breakdown=dict(complexity_counts),
        provider_distribution=dict(provider_counts),
        model_distribution=dict(model_counts),
        latency_by_model=latency_by_model,
        recent_activity_timeline=recent_activity_timeline,
    )
