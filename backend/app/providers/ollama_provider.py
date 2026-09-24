import time
import httpx
from typing import List, Optional
from backend.app.providers.base import ModelProvider, ProviderResponse


class OllamaProvider(ModelProvider):
    """
    Ollama Provider: Zero-API-key local pre-trained model inference.
    Connects to an existing local Ollama server running on http://localhost:11434.
    Supports Llama 3, Mistral, Gemma 2, Phi-3, Qwen 2.5, DeepSeek, etc.
    """

    def __init__(self, base_url: str = "http://localhost:11434"):
        self.base_url = base_url.rstrip("/")
        self._is_available: bool = False
        self._last_checked: float = 0.0

    @property
    def provider_name(self) -> str:
        return "ollama"

    @property
    def display_name(self) -> str:
        return "Ollama (Local Pre-trained)"

    def is_configured(self) -> bool:
        # Check cached availability (cache for 15s)
        now = time.time()
        if now - self._last_checked > 15.0:
            self._last_checked = now
            try:
                with httpx.Client(timeout=1.5) as client:
                    resp = client.get(f"{self.base_url}/api/tags")
                    self._is_available = resp.status_code == 200
            except Exception:
                self._is_available = False
        return self._is_available

    def get_status(self) -> str:
        if self.is_configured():
            return "Running (Online)"
        return "Not Running (localhost:11434)"

    async def generate(
        self,
        prompt: str,
        model: str,
        simulate_failure: bool = False,
        **kwargs
    ) -> ProviderResponse:
        if simulate_failure:
            raise RuntimeError("Simulated failure injected into OllamaProvider.")

        # Clean model name
        clean_model = model.replace("ollama/", "")
        if clean_model.startswith("ollama-"):
            clean_model = clean_model.replace("ollama-", "")

        url = f"{self.base_url}/api/generate"
        payload = {
            "model": clean_model,
            "prompt": prompt,
            "stream": False,
        }

        start_time = time.perf_counter()
        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(url, json=payload)
            except httpx.RequestError as exc:
                raise RuntimeError(f"Ollama server connection error at {self.base_url}: {str(exc)}")

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0

        if response.status_code != 200:
            raise RuntimeError(f"Ollama error (HTTP {response.status_code}): {response.text}")

        data = response.json()
        generated_text = data.get("response", "").strip()

        input_tokens = data.get("prompt_eval_count") or max(1, len(prompt) // 4)
        output_tokens = data.get("eval_count") or max(1, len(generated_text) // 4)

        return ProviderResponse(
            text=generated_text,
            model=clean_model,
            provider="ollama",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            latency_ms=round(elapsed_ms, 2),
            is_simulated=False,
            raw_metadata={"model": clean_model, "total_duration": data.get("total_duration")},
        )
