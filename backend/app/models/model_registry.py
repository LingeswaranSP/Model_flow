from datetime import datetime
from sqlalchemy import Column, String, Float, Boolean, DateTime, JSON
from backend.app.core.database import Base


class ModelRecord(Base):
    __tablename__ = "models"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    provider = Column(String, nullable=False, index=True)  # mock, gemini, groq, openrouter
    model_name = Column(String, nullable=False)
    quality_score = Column(Float, nullable=False)  # Prototype Benchmark / Demo Estimate [0.0 - 1.0]
    speed_score = Column(Float, nullable=False)    # Prototype Benchmark / Demo Estimate [0.0 - 1.0]
    cost_score = Column(Float, nullable=False)     # 1.0 = Free/Lowest cost
    capabilities = Column(JSON, nullable=False, default=list)  # ["general", "coding", "reasoning", ...]
    is_active = Column(Boolean, default=True, index=True)
    score_type = Column(String, default="Prototype benchmark")  # "Prototype benchmark" or "Demo estimate"
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
