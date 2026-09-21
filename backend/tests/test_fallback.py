import pytest
from backend.app.services.orchestrator import orchestrator
from backend.app.schemas.routing import RouteRequest


@pytest.mark.asyncio
async def test_no_api_keys_routes_to_mock(async_client):
    """
    When no external API keys are configured, the orchestrator should cleanly route to Mock models.
    """
    req = RouteRequest(prompt="What is 2 + 2?")
    response = await async_client.post("/api/v1/route", json=req.model_dump())

    assert response.status_code == 200
    data = response.json()
    assert data["actual_provider"] == "mock"
    assert "4" in data["response"]
    assert data["latency_is_simulated"] is True


@pytest.mark.asyncio
async def test_simulated_provider_failure_triggers_fallback(async_client):
    """
    If simulate_failure=True is passed, the primary provider fails and the fallback chain is activated.
    """
    req = RouteRequest(
        prompt="Write a Python function to remove duplicates from a list.",
        simulate_failure=True
    )
    response = await async_client.post("/api/v1/route", json=req.model_dump())

    assert response.status_code == 200
    data = response.json()
    assert data["fallback_used"] is True
    assert data["fallback_reason"] is not None
    assert "failed" in data["fallback_reason"].lower()
    assert data["actual_provider"] == "mock"
    assert "def remove_duplicates" in data["response"]
