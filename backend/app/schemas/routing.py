from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field


class RouteRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=10000, description="The user task or prompt to route")
    force_provider: Optional[str] = Field(None, description="Optional override to force a specific provider (for testing/demo)")
    simulate_failure: Optional[bool] = Field(False, description="Simulate primary provider failure to demonstrate automatic fallback")
    conversation_id: Optional[str] = Field(None, description="Active conversation session ID to append this message to")


class TaskAnalysis(BaseModel):
    task_type: str = Field(..., description="Classification (e.g. coding, reasoning, data_analysis, general_question, etc.)")
    complexity: str = Field(..., description="'low', 'medium', or 'high'")
    complexity_score: float = Field(..., ge=0.0, le=1.0, description="Calculated complexity score [0.0 - 1.0]")
    quality_requirement: float = Field(..., ge=0.0, le=1.0)
    speed_requirement: float = Field(..., ge=0.0, le=1.0)
    cost_sensitivity: float = Field(..., ge=0.0, le=1.0)
    required_capabilities: List[str] = Field(default_factory=list)
    rationale: str = Field(..., description="Explanation of why this task was classified with this complexity")


class CandidateEvaluation(BaseModel):
    model_id: str
    model_name: str
    provider: str
    total_score: float
    quality_score: float
    speed_score: float
    cost_score: float
    capability_score: float
    score_type: str = "Prototype benchmark"
    is_available: bool
    availability_reason: str
    selected: bool
    notes: Optional[str] = None


class RouteResponse(BaseModel):
    request_id: str
    conversation_id: Optional[str] = None
    prompt: str
    response: str
    task_analysis: TaskAnalysis
    selected_model: str
    selected_provider: str
    fallback_used: bool
    fallback_reason: Optional[str] = None
    actual_provider: str
    actual_model: str
    provider_cost: float
    provider_cost_label: str
    estimated_standard_cost: float
    cost_savings: float
    latency_ms: float
    latency_is_simulated: bool
    input_tokens: int
    output_tokens: int
    decision_reason: str
    candidate_evaluations: List[CandidateEvaluation]
    status: str
    created_at: datetime


class AnalyzeTaskRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=10000)
