from typing import List, Optional
from pydantic import BaseModel


class ProviderStatus(BaseModel):
    name: str
    display_name: str
    status: str  # "Available", "Not Configured", "Rate Limited", "Always Available", "Degraded"
    is_configured: bool
    is_always_available: bool = False
    supported_models: List[str]
    free_tier_details: str
    doc_url: str
    message: Optional[str] = None


class ProvidersStatusResponse(BaseModel):
    providers: List[ProviderStatus]
    default_provider: str
