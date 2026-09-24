import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, Boolean, DateTime, Integer, JSON
from backend.app.core.database import Base


class RoutingRequestRecord(Base):
    __tablename__ = "requests"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    user_id = Column(String, nullable=True, index=True)
    conversation_id = Column(String, nullable=True, index=True)
    prompt = Column(Text, nullable=False)
    response = Column(Text, nullable=True)
    task_type = Column(String, nullable=False, index=True)  # coding, reasoning, etc.
    complexity = Column(String, nullable=False, index=True)  # low, medium, high
    complexity_score = Column(Float, nullable=True)
    
    selected_model = Column(String, nullable=False)
    selected_provider = Column(String, nullable=False)
    
    fallback_used = Column(Boolean, default=False, nullable=False)
    fallback_reason = Column(Text, nullable=True)
    actual_provider = Column(String, nullable=False)
    actual_model = Column(String, nullable=False)
    
    input_tokens = Column(Integer, default=0, nullable=False)
    output_tokens = Column(Integer, default=0, nullable=False)
    
    provider_cost = Column(Float, default=0.0, nullable=False)  # $0 for free tier
    estimated_cost = Column(Float, default=0.0, nullable=False)  # Standard commercial model benchmark cost
    
    latency_ms = Column(Float, nullable=False)
    latency_is_simulated = Column(Boolean, default=False, nullable=False)
    
    status = Column(String, default="success", nullable=False, index=True)  # success, fallback, error
    decision_reason = Column(Text, nullable=True)
    candidate_evaluations = Column(JSON, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
