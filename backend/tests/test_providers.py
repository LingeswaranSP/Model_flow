import pytest
from backend.app.providers.mock_provider import MockProvider
from backend.app.providers.gemini_provider import GeminiProvider
from backend.app.providers.groq_provider import GroqProvider
from backend.app.providers.openrouter_provider import OpenRouterProvider
from backend.app.providers.registry import provider_registry


@pytest.mark.asyncio
async def test_mock_provider_basic_generation():
    provider = MockProvider()
    assert provider.is_configured() is True
    assert provider.get_status() == "Always Available"

    resp = await provider.generate(
        prompt="What is 2 + 2?",
        model="mock-fast-1"
    )

    assert resp.provider == "mock"
    assert "4" in resp.text
    assert resp.is_simulated is True
    assert resp.latency_ms > 0
    assert resp.input_tokens > 0
    assert resp.output_tokens > 0


@pytest.mark.asyncio
async def test_mock_provider_coding_generation():
    provider = MockProvider()
    resp = await provider.generate(
        prompt="Write a Python function to remove duplicates from a list.",
        model="mock-balanced-1"
    )

    assert "def remove_duplicates" in resp.text
    assert resp.provider == "mock"


@pytest.mark.asyncio
async def test_mock_provider_failure_injection():
    provider = MockProvider()
    with pytest.raises(RuntimeError, match="Simulated failure injected"):
        await provider.generate(
            prompt="Test",
            model="mock-fast-1",
            simulate_failure=True
        )


def test_unconfigured_external_providers():
    gemini = GeminiProvider()
    groq = GroqProvider()
    openrouter = OpenRouterProvider()

    # If keys are unset, they report Not Configured
    if not gemini.api_key:
        assert gemini.get_status() == "Not Configured"
    if not groq.api_key:
        assert groq.get_status() == "Not Configured"
    if not openrouter.api_key:
        assert openrouter.get_status() == "Not Configured"


def test_provider_registry_statuses():
    status_resp = provider_registry.get_provider_statuses()
    assert len(status_resp.providers) >= 4
    mock_status = next(p for p in status_resp.providers if p.name == "mock")
    assert mock_status.status == "Always Available"
    assert mock_status.is_configured is True
