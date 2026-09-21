import time
import httpx
from typing import Optional
from backend.app.core.config import settings
from backend.app.providers.base import ModelProvider, ProviderResponse


class OpenRouterProvider(ModelProvider):
    """
    OpenRouter Provider: Access to free open-weights and free-tier models.
    Models supported: meta-llama/llama-3.2-3b-instruct:free, qwen/qwen-2.5-coder-32b-instruct:free, etc.
    """

    def __init__(self):
        self.api_key = settings.OPENROUTER_API_KEY
        self.base_url = "https://openrouter.ai/api/v1"
        self._is_rate_limited_until: float = 0.0

    @property
    def provider_name(self) -> str:
        return "openrouter"

    @property
    def display_name(self) -> str:
        return "OpenRouter (Free Models)"

    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key.strip())

    def get_status(self) -> str:
        if not self.is_configured():
            return "Not Configured"
        if time.time() < self._is_rate_limited_until:
            return "Rate Limited"
        return "Available"

    async def generate(
        self,
        prompt: str,
        model: str,
        simulate_failure: bool = False,
        **kwargs
    ) -> ProviderResponse:
        if simulate_failure:
            raise RuntimeError("Simulated failure injected into OpenRouterProvider for fallback testing.")

        if not self.is_configured():
            raise RuntimeError("OpenRouter API key is not configured. Set OPENROUTER_API_KEY in .env.")

        if time.time() < self._is_rate_limited_until:
            raise RuntimeError(f"OpenRouter API is temporarily rate limited. Try again in {int(self._is_rate_limited_until - time.time())}s.")

        clean_model = model
        # Ensure free suffix is present if not specified for openrouter free models
        if not clean_model.endswith(":free") and "free" in clean_model:
            clean_model = f"{clean_model}:free"

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "ModelFlow Prototype",
            "Content-Type": "application/json"
        }
        payload = {
            "model": clean_model,
            "messages": [
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.7
        }

        start_time = time.perf_counter()
        async with httpx.AsyncClient(timeout=35.0) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload
                )
            except httpx.RequestError as exc:
                raise RuntimeError(f"OpenRouter API connection error: {str(exc)}")

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0

        if response.status_code == 429:
            self._is_rate_limited_until = time.time() + 60.0
            raise RuntimeError("OpenRouter free tier rate limit reached (HTTP 429).")

        if response.status_code != 200:
            error_details = response.text
            raise RuntimeError(f"OpenRouter API error (HTTP {response.status_code}): {error_details}")

        data = response.json()
        try:
            choices = data.get("choices", [])
            if not choices:
                raise RuntimeError("OpenRouter API returned no completion choices.")
            text = choices[0].get("message", {}).get("content", "")
        except Exception as e:
            raise RuntimeError(f"Failed to parse OpenRouter API response: {str(e)}")

        usage = data.get("usage", {})
        input_tokens = usage.get("prompt_tokens", max(1, len(prompt) // 4))
        output_tokens = usage.get("completion_tokens", max(1, len(text) // 4))

        return ProviderResponse(
            text=text,
            model=clean_model,
            provider="openrouter",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            latency_ms=round(elapsed_ms, 2),
            is_simulated=False,
            raw_metadata={"usage": usage}
        )
