from typing import List, Optional, Any, Dict
from datetime import datetime
from pydantic import BaseModel, Field


class ConversationCreate(BaseModel):
    title: Optional[str] = "New Chat"


class ConversationUpdate(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)


class ConversationSummary(BaseModel):
    id: str
    user_id: Optional[str] = None
    title: str
    message_count: int = 0
    last_prompt: Optional[str] = None
    last_response: Optional[str] = None
    actual_model: Optional[str] = None
    actual_provider: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class ConversationListResponse(BaseModel):
    items: List[ConversationSummary]
    total: int


class ConversationDetail(BaseModel):
    id: str
    user_id: Optional[str] = None
    title: str
    created_at: datetime
    updated_at: datetime
    turns: List[Dict[str, Any]]
