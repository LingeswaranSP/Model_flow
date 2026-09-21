from typing import Dict, List, Any
from pydantic import BaseModel


class AnalyticsOverview(BaseModel):
    total_requests: int
    average_latency_ms: float
    total_estimated_cost_saved: float
    fallback_rate_pct: float
    complexity_breakdown: Dict[str, int]
    provider_distribution: Dict[str, int]
    model_distribution: Dict[str, int]
    latency_by_model: Dict[str, float]
    recent_activity_timeline: List[Dict[str, Any]]
