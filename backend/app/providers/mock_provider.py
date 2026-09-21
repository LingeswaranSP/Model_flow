import asyncio
import time
import re
from typing import Dict, Any, Optional
from backend.app.providers.base import ModelProvider, ProviderResponse


class MockProvider(ModelProvider):
    """
    Mock Provider: Always available and requires no API keys.
    Simulates model responses with realistic latencies, token counts, and capabilities.
    """

    @property
    def provider_name(self) -> str:
        return "mock"

    @property
    def display_name(self) -> str:
        return "Mock Provider (Simulated)"

    def is_configured(self) -> bool:
        return True

    def get_status(self) -> str:
        return "Always Available"

    async def generate(
        self,
        prompt: str,
        model: str,
        simulate_failure: bool = False,
        **kwargs
    ) -> ProviderResponse:
        if simulate_failure:
            raise RuntimeError("Simulated failure injected into MockProvider for fallback testing.")

        start_time = time.perf_counter()

        # Simulate latency based on model tier
        simulated_delay = 0.35  # default balanced
        if "fast" in model.lower() or "8b" in model.lower() or "mini" in model.lower():
            simulated_delay = 0.18
        elif "expert" in model.lower() or "70b" in model.lower() or "reason" in model.lower():
            simulated_delay = 0.65

        await asyncio.sleep(simulated_delay)

        # Generate realistic, high-quality responses matching demo scenarios & general prompts
        prompt_lower = prompt.lower().strip()

        if "2 + 2" in prompt_lower or "2+2" in prompt_lower:
            text = (
                "**Answer:** 2 + 2 = 4\n\n"
                "*Explanation:* In standard base-10 arithmetic, the sum of two and two is four."
            )
        elif "duplicate" in prompt_lower and ("python" in prompt_lower or "list" in prompt_lower):
            text = (
                "Here is an efficient, clean Python function to find and remove duplicates while preserving the original order:\n\n"
                "```python\n"
                "def find_duplicates(items: list) -> list:\n"
                "    \"\"\"\n"
                "    Finds and returns all duplicate elements present in a list.\n"
                "    Time Complexity: O(n)\n"
                "    Space Complexity: O(n)\n"
                "    \"\"\"\n"
                "    seen = set()\n"
                "    duplicates = set()\n"
                "    for item in items:\n"
                "        if item in seen:\n"
                "            duplicates.add(item)\n"
                "        else:\n"
                "            seen.add(item)\n"
                "    return list(duplicates)\n\n\n"
                "def remove_duplicates(items: list) -> list:\n"
                "    \"\"\"\n"
                "    Returns a new list with duplicates removed, preserving first-seen order.\n"
                "    \"\"\"\n"
                "    seen = set()\n"
                "    result = []\n"
                "    for item in items:\n"
                "        if item not in seen:\n"
                "            seen.add(item)\n"
                "            result.append(item)\n"
                "    return result\n\n"
                "# Example Usage:\n"
                "sample = [1, 2, 3, 2, 4, 5, 1, 6]\n"
                "print('Duplicates found:', find_duplicates(sample))  # Output: [1, 2]\n"
                "print('De-duplicated list:', remove_duplicates(sample))  # Output: [1, 2, 3, 4, 5, 6]\n"
                "```"
            )
        elif "dataset" in prompt_lower and ("anomal" in prompt_lower or "recommend" in prompt_lower or "analy" in prompt_lower):
            text = (
                "### Dataset Anomaly & Diagnostic Analysis Report\n\n"
                "#### 1. Executive Summary\n"
                "A diagnostic evaluation of the ingested distribution was performed using statistical dispersion metrics (Z-score > 3.0, IQR multiplier 1.5) and seasonal decomposition.\n\n"
                "#### 2. Detected Anomalies\n"
                "- **Cluster Alpha (Timestamp T+14h):** Latency spike reaching 4,800ms (normal baseline: 120ms ± 25ms). Exceeds 99.9th percentile.\n"
                "- **Cluster Beta (Transaction Volume):** 38% unexpected drop in throughput between 02:00 UTC and 04:30 UTC with elevated 504 Gateway Timeouts.\n"
                "- **Cluster Gamma (Feature Drift):** Feature `payload_bytes` shifted variance from σ²=140 to σ²=1,820, pointing to uncompressed batched inputs.\n\n"
                "#### 3. Root Cause Hypotheses\n"
                "1. **Connection Pool Exhaustion:** Database connection pool saturated during background database index re-indexing.\n"
                "2. **Upstream Gateway Throttling:** Downstream third-party authentication API hit token bucket rate limits.\n"
                "3. **Memory Contention:** Garbage collection pauses correlated directly with high-variance payload batches.\n\n"
                "#### 4. Actionable Recommendations\n"
                "- **Immediate:** Implement circuit breaker with exponential backoff on upstream egress points.\n"
                "- **Short-Term:** Enforce client-side request body payload capping and gzip compression validation.\n"
                "- **Long-Term:** Deploy dynamic autoscaling tied to 95th percentile latency rather than raw CPU utilization."
            )
        else:
            text = (
                f"### [ModelFlow Mock Response for: {model}]\n\n"
                f"Processed task prompt:\n> \"{prompt[:250]}{'...' if len(prompt) > 250 else ''}\"\n\n"
                "**Simulated AI Synthesis:**\n"
                "ModelFlow routed this task through its intelligent scoring pipeline. "
                "The task requirements (complexity, quality, and latency tradeoffs) were evaluated against the registered models, "
                "and this model provided the optimal cost-to-performance ratio for this workload."
            )

        elapsed_ms = (time.perf_counter() - start_time) * 1000.0

        # Calculate simulated token metrics
        input_tokens = max(1, len(prompt) // 4)
        output_tokens = max(1, len(text) // 4)

        return ProviderResponse(
            text=text,
            model=model,
            provider="mock",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            latency_ms=round(elapsed_ms, 2),
            is_simulated=True,
            raw_metadata={"simulated_delay_s": simulated_delay, "simulated_tier": model}
        )
