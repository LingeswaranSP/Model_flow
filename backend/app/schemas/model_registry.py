from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict


class ModelBase(BaseModel):
    id: str
    name: str
    provider: str
    model_name: str
    quality_score: float = Field(..., ge=0.0, le=1.0)
    speed_score: float = Field(..., ge=0.0, le=1.0)
    cost_score: float = Field(..., ge=0.0, le=1.0)
    capabilities: List[str]
    is_active: bool = True
    score_type: str = "Prototype benchmark"
    description: Optional[str] = None


class ModelCreate(ModelBase):
    pass


class ModelResponse(ModelBase):
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
