from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field


class ProviderResponse(BaseModel):
    text: str
    model: str
    provider: str
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: float = 0.0
    is_simulated: bool = False
    raw_metadata: Dict[str, Any] = Field(default_factory=dict)


class ModelProvider(ABC):
    """
    Abstract base class defining the uniform interface for all model providers.
    The routing engine interacts solely with this abstraction.
    """

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Returns provider identifier, e.g. 'mock', 'gemini', 'groq', 'openrouter'"""
        pass

    @property
    @abstractmethod
    def display_name(self) -> str:
        """User-friendly display name"""
        pass

    @abstractmethod
    def is_configured(self) -> bool:
        """Whether required credentials/API keys are present."""
        pass

    @abstractmethod
    def get_status(self) -> str:
        """Returns 'Available', 'Not Configured', 'Rate Limited', 'Always Available', etc."""
        pass

    @abstractmethod
    async def generate(
        self,
        prompt: str,
        model: str,
        **kwargs
    ) -> ProviderResponse:
        """
        Executes generation using the requested model.
        Must raise an exception on network failure, rate limit, or outage to trigger fallback.
        """
        pass
