from typing import Dict, List, Optional
from backend.app.core.config import settings
from backend.app.providers.base import ModelProvider
from backend.app.providers.mock_provider import MockProvider
from backend.app.providers.gemini_provider import GeminiProvider
from backend.app.providers.groq_provider import GroqProvider
from backend.app.providers.openrouter_provider import OpenRouterProvider
from backend.app.providers.ollama_provider import OllamaProvider
from backend.app.schemas.provider import ProviderStatus, ProvidersStatusResponse


class ProviderRegistry:
    """
    Central registry managing all AI model providers.
    Decouples routing logic from concrete provider integrations.
    """

    def __init__(self):
        self._providers: Dict[str, ModelProvider] = {
            "mock": MockProvider(),
            "ollama": OllamaProvider(),
            "gemini": GeminiProvider(),
            "groq": GroqProvider(),
            "openrouter": OpenRouterProvider(),
        }

    def get_provider(self, name: str) -> ModelProvider:
        clean_name = name.lower().strip()
        if clean_name not in self._providers:
            # Fallback to mock if provider not recognized
            return self._providers["mock"]
        return self._providers[clean_name]

    def get_all_providers(self) -> Dict[str, ModelProvider]:
        return self._providers

    def configure_provider(self, name: str, api_key: str) -> bool:
        clean_name = name.lower().strip()
        if clean_name in self._providers:
            provider = self._providers[clean_name]
            if hasattr(provider, "api_key"):
                provider.api_key = api_key.strip()
                return True
        return False

    def get_provider_statuses(self) -> ProvidersStatusResponse:
        statuses: List[ProviderStatus] = []

        # Provider metadata definitions
        metadata = {
            "mock": {
                "display_name": "Mock Provider (Simulated)",
                "models": ["mock-fast-1", "mock-balanced-1", "mock-expert-1"],
                "free_tier_details": "Zero configuration required. Always available offline.",
                "doc_url": "https://github.com",
                "is_always_available": True,
            },
            "ollama": {
                "display_name": "Ollama (Local Pre-trained)",
                "models": ["llama3.2", "llama3.1", "mistral", "gemma2", "qwen2.5"],
                "free_tier_details": "Runs 100% free locally on your computer with zero API keys.",
                "doc_url": "https://ollama.ai",
                "is_always_available": False,
            },
            "gemini": {
                "display_name": "Google Gemini API",
                "models": ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-1.5-flash-8b"],
                "free_tier_details": "Free tier available via Google AI Studio (up to 15 RPM).",
                "doc_url": "https://ai.google.dev/gemini-api/docs",
                "is_always_available": False,
            },
            "groq": {
                "display_name": "Groq Cloud API",
                "models": ["llama-3.1-8b-instant", "llama-3.3-70b-versatile", "gemma2-9b-it"],
                "free_tier_details": "High-throughput free tier on Groq Cloud LPU inference engine.",
                "doc_url": "https://console.groq.com/docs",
                "is_always_available": False,
            },
            "openrouter": {
                "display_name": "OpenRouter (Free Models)",
                "models": [
                    "meta-llama/llama-3.2-3b-instruct:free",
                    "qwen/qwen-2.5-coder-32b-instruct:free",
                    "google/gemini-2.0-flash-exp:free"
                ],
                "free_tier_details": "Free community access to select open-weights models.",
                "doc_url": "https://openrouter.ai/docs",
                "is_always_available": False,
            }
        }

        for name, provider in self._providers.items():
            meta = metadata.get(name, {})
            status_str = provider.get_status()
            is_configured = provider.is_configured()

            statuses.append(
                ProviderStatus(
                    name=name,
                    display_name=meta.get("display_name", name.title()),
                    status=status_str,
                    is_configured=is_configured,
                    is_always_available=meta.get("is_always_available", False),
                    supported_models=meta.get("models", []),
                    free_tier_details=meta.get("free_tier_details", ""),
                    doc_url=meta.get("doc_url", ""),
                    message="Configured and active" if is_configured else "Add API key in .env to activate"
                )
            )

        return ProvidersStatusResponse(
            providers=statuses,
            default_provider=settings.DEFAULT_PROVIDER
        )


provider_registry = ProviderRegistry()
