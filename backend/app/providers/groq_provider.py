import time
import httpx
from typing import Optional
from backend.app.core.config import settings
from backend.app.providers.base import ModelProvider, ProviderResponse


class GroqProvider(ModelProvider):
    """
    Groq API Provider: High-speed LPU inference with free-tier access.
    Models supported: llama-3.1-8b-instant, llama-3.3-70b-versatile, gemma2-9b-it
    """

    def __init__(self):
        self.api_key = settings.GROQ_API_KEY
        self.base_url = "https://api.groq.com/openai/v1"
        self._is_rate_limited_until: float = 0.0

    @property
    def provider_name(self) -> str:
        return "groq"

    @property
    def display_name(self) -> str:
        return "Groq Cloud"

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
            raise RuntimeError("Simulated failure injected into GroqProvider for fallback testing.")

        if not self.is_configured():
            raise RuntimeError("Groq API key is not configured. Set GROQ_API_KEY in .env.")

        if time.time() < self._is_rate_limited_until:
            raise RuntimeError(f"Groq API is temporarily rate limited. Try again in {int(self._is_rate_limited_until - time.time())}s.")

        # Normalize model name
        clean_model = model
        if clean_model.startswith("groq/"):
            clean_model = clean_model.replace("groq/", "")

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": clean_model,
            "messages": [
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.7,
            "max_tokens": 2048
        }

        start_time = time.perf_counter()
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload
                )
            except httpx.RequestError as exc:
                raise RuntimeError(f"Groq API connection error: {str(exc)}")

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0

        if response.status_code == 429:
            self._is_rate_limited_until = time.time() + 60.0
            raise RuntimeError("Groq API rate limit exceeded (HTTP 429). Free-tier quota reached.")

        if response.status_code != 200:
            error_details = response.text
            raise RuntimeError(f"Groq API error (HTTP {response.status_code}): {error_details}")

        data = response.json()
        try:
            choices = data.get("choices", [])
            if not choices:
                raise RuntimeError("Groq API returned no completion choices.")
            text = choices[0].get("message", {}).get("content", "")
        except Exception as e:
            raise RuntimeError(f"Failed to parse Groq API response: {str(e)}")

        usage = data.get("usage", {})
        input_tokens = usage.get("prompt_tokens", max(1, len(prompt) // 4))
        output_tokens = usage.get("completion_tokens", max(1, len(text) // 4))

        return ProviderResponse(
            text=text,
            model=clean_model,
            provider="groq",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            latency_ms=round(elapsed_ms, 2),
            is_simulated=False,
            raw_metadata={"usage": usage}
        )
