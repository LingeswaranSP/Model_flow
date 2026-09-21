import pytest
from backend.app.utils.cost_calculator import calculate_cost_metrics, calculate_token_usage


def test_free_tier_cost_distinction():
    metrics = calculate_cost_metrics(
        provider="groq",
        model="llama-3.1-8b-instant",
        input_tokens=150,
        output_tokens=300
    )

    # Provider cost must be $0.0 for free tier
    assert metrics["provider_cost"] == 0.0
    assert "Free-tier" in metrics["provider_cost_label"]

    # Estimated standard cost represents commercial market baseline
    assert metrics["estimated_standard_cost"] > 0.0
    assert metrics["cost_savings"] == metrics["estimated_standard_cost"]


def test_token_approximation():
    prompt = "This is a simple prompt of twelve words for testing."
    response = "This is a short simulated response output."

    in_tokens, out_tokens = calculate_token_usage(prompt, response)
    assert in_tokens > 0
    assert out_tokens > 0
