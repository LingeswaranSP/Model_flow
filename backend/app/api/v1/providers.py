from fastapi import APIRouter
from backend.app.providers.registry import provider_registry
from backend.app.schemas.provider import ProvidersStatusResponse

router = APIRouter(prefix="/providers", tags=["Providers"])


@router.get("/status", response_model=ProvidersStatusResponse)
async def get_provider_status():
    """
    Returns real-time health and configuration status for all supported providers:
    Mock, Google Gemini, Groq Cloud, and OpenRouter.
    """
    return provider_registry.get_provider_statuses()
