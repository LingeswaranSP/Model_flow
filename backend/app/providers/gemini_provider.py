import time
import httpx
from typing import Optional
from backend.app.core.config import settings
from backend.app.providers.base import ModelProvider, ProviderResponse


class GeminiProvider(ModelProvider):
    """
    Google Gemini API Provider with free-tier access via Google AI Studio.
    Models supported: gemini-1.5-flash, gemini-2.0-flash, gemini-1.5-flash-8b
    """

    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.base_url = "https://generativelanguage.googleapis.com/v1beta"
        self._is_rate_limited_until: float = 0.0

    @property
    def provider_name(self) -> str:
        return "gemini"

    @property
    def display_name(self) -> str:
        return "Google Gemini"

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
            raise RuntimeError("Simulated failure injected into GeminiProvider for fallback testing.")

        if not self.is_configured():
            raise RuntimeError("Gemini API key is not configured. Set GEMINI_API_KEY in .env.")

        if time.time() < self._is_rate_limited_until:
            raise RuntimeError(f"Gemini API is temporarily rate limited. Try again in {int(self._is_rate_limited_until - time.time())}s.")

        # Normalize model name for Google API (strip prefix if present)
        clean_model = model
        if clean_model.startswith("gemini/"):
            clean_model = clean_model.replace("gemini/", "")
        elif not clean_model.startswith("gemini-"):
            clean_model = f"gemini-{clean_model}"

        url = f"{self.base_url}/models/{clean_model}:generateContent"
        params = {"key": self.api_key}
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 2048
            }
        }

        start_time = time.perf_counter()
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post(url, params=params, json=payload)
            except httpx.RequestError as exc:
                raise RuntimeError(f"Gemini API connection error: {str(exc)}")

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0

        if response.status_code == 429:
            self._is_rate_limited_until = time.time() + 60.0  # Cool off 60s
            raise RuntimeError("Gemini API rate limit exceeded (HTTP 429). Free-tier quota reached.")

        if response.status_code != 200:
            error_details = response.text
            raise RuntimeError(f"Gemini API error (HTTP {response.status_code}): {error_details}")

        data = response.json()
        try:
            candidates = data.get("candidates", [])
            if not candidates:
                raise RuntimeError("Gemini API returned no candidates in response.")
            
            first_candidate = candidates[0]
            parts = first_candidate.get("content", {}).get("parts", [])
            text = "".join(p.get("text", "") for p in parts)
        except Exception as e:
            raise RuntimeError(f"Failed to parse Gemini API response: {str(e)}")

        # Extract token usage metadata from Gemini
        usage = data.get("usageMetadata", {})
        input_tokens = usage.get("promptTokenCount", max(1, len(prompt) // 4))
        output_tokens = usage.get("candidatesTokenCount", max(1, len(text) // 4))

        return ProviderResponse(
            text=text,
            model=clean_model,
            provider="gemini",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            latency_ms=round(elapsed_ms, 2),
            is_simulated=False,
            raw_metadata={"usage": usage}
        )
