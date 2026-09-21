from typing import Tuple, Dict, Any

# Standard commercial benchmark costs (e.g. typical commercial API like GPT-4o)
# per 1,000 tokens: $0.0025 input, $0.0100 output
COMMERCIAL_BENCHMARK_INPUT_PER_1K = 0.0025
COMMERCIAL_BENCHMARK_OUTPUT_PER_1K = 0.0100


def calculate_token_usage(prompt: str, response: str) -> Tuple[int, int]:
    """
    Approximates token count when provider doesn't report exact usage.
    Rule of thumb: ~4 characters per token in English / code.
    """
    input_tokens = max(1, len(prompt) // 4)
    output_tokens = max(1, len(response) // 4)
    return input_tokens, output_tokens


def calculate_cost_metrics(
    provider: str,
    model: str,
    input_tokens: int,
    output_tokens: int
) -> Dict[str, Any]:
    """
    Calculates:
    1. provider_cost: Real direct cost to the user ($0.00 for free tier)
    2. provider_cost_label: Explanatory label ('$0.00 (Free Tier)')
    3. estimated_standard_cost: What a standard commercial API would cost
    4. cost_savings: The direct money saved by using this free/efficient route
    """
    # All supported providers in ModelFlow prototype are operating under free tier
    provider_cost = 0.0
    provider_cost_label = "$0.00 (Free-tier usage)"

    # Commercial benchmark calculation
    input_cost = (input_tokens / 1000.0) * COMMERCIAL_BENCHMARK_INPUT_PER_1K
    output_cost = (output_tokens / 1000.0) * COMMERCIAL_BENCHMARK_OUTPUT_PER_1K
    estimated_standard_cost = round(input_cost + output_cost, 6)

    # Cost savings
    cost_savings = max(0.0, round(estimated_standard_cost - provider_cost, 6))

    return {
        "provider_cost": provider_cost,
        "provider_cost_label": provider_cost_label,
        "estimated_standard_cost": estimated_standard_cost,
        "cost_savings": cost_savings,
    }
