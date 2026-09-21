from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, status
from backend.app.providers.registry import provider_registry
from backend.app.schemas.provider import ProvidersStatusResponse

router = APIRouter(prefix="/providers", tags=["Providers"])


class ConfigureProviderRequest(BaseModel):
    provider: str = Field(..., description="Provider name: 'gemini', 'groq', or 'openrouter'")
    api_key: str = Field(..., description="The API key to configure")


@router.get("/status", response_model=ProvidersStatusResponse)
async def get_provider_status():
    """
    Returns real-time health and configuration status for all supported providers:
    Mock, Google Gemini, Groq Cloud, and OpenRouter.
    """
    return provider_registry.get_provider_statuses()


@router.post("/configure")
async def configure_provider(req: ConfigureProviderRequest):
    """
    Dynamically configures credentials for an AI provider (e.g. Google Gemini or Groq Cloud),
    immediately enabling live AI API execution without restarting the server.
    """
    clean_name = req.provider.lower().strip()
    if clean_name not in ["gemini", "groq", "openrouter"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported provider: {req.provider}. Supported: gemini, groq, openrouter."
        )

    success = provider_registry.configure_provider(clean_name, req.api_key)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to configure provider: {clean_name}."
        )

    return {
        "status": "configured",
        "provider": clean_name,
        "message": f"Successfully activated {clean_name.title()} provider."
    }
