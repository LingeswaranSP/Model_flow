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
        key = self.api_key or settings.GROQ_API_KEY
        return bool(key and key.strip())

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

        effective_key = (self.api_key or settings.GROQ_API_KEY or "").strip()
        if not effective_key:
            raise RuntimeError("Groq API key is not configured. Set GROQ_API_KEY in .env.")

        if time.time() < self._is_rate_limited_until:
            raise RuntimeError(f"Groq API is temporarily rate limited. Try again in {int(self._is_rate_limited_until - time.time())}s.")

        # Normalize model name to available Groq models
        clean_model = model.replace("groq/", "").strip()
        model_map = {
            "llama-3.3-70b-versatile": "openai/gpt-oss-120b",
            "llama-3.1-8b-instant": "openai/gpt-oss-20b",
            "gemma2-9b-it": "qwen/qwen3.8-27b",
            "groq-llama-3.3-70b": "openai/gpt-oss-120b",
            "groq-llama-3.1-8b": "openai/gpt-oss-20b",
            "groq-gemma-2-9b": "qwen/qwen3.8-27b",
        }
        target_model = model_map.get(clean_model, clean_model)

        headers = {
            "Authorization": f"Bearer {effective_key}",
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
        }

        start_time = time.perf_counter()
        response = None
        models_to_try = [target_model, "openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"]

        chat_messages = kwargs.get("messages")
        if not chat_messages:
            chat_messages = [{"role": "user", "content": prompt}]

        async with httpx.AsyncClient(timeout=30.0) as client:
            for m in dict.fromkeys(models_to_try):
                payload = {
                    "model": m,
                    "messages": chat_messages,
                    "temperature": 0.7,
                    "max_tokens": 2048
                }
                try:
                    res = await client.post(
                        f"{self.base_url}/chat/completions",
                        headers=headers,
                        json=payload
                    )
                    if res.status_code == 200:
                        response = res
                        clean_model = m
                        break
                    elif res.status_code == 429:
                        self._is_rate_limited_until = time.time() + 60.0
                        raise RuntimeError("Groq API rate limit exceeded (HTTP 429). Free-tier quota reached.")
                except httpx.RequestError as exc:
                    raise RuntimeError(f"Groq API connection error: {str(exc)}")

        if not response or response.status_code != 200:
            err_msg = response.text if response else "Unknown Groq error"
            raise RuntimeError(f"Groq API error: {err_msg}")

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0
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
            raw_metadata={"usage": usage, "groq_model": clean_model}
        )
