import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_endpoint(async_client: AsyncClient):
    response = await async_client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["online", "degraded"]
    assert "app_name" in data
    assert data["app_name"] == "ModelFlow"


@pytest.mark.asyncio
async def test_models_endpoint(async_client: AsyncClient):
    response = await async_client.get("/api/v1/models")
    assert response.status_code == 200
    models = response.json()
    assert len(models) > 0
    # Verify model structure
    first_model = models[0]
    assert "id" in first_model
    assert "provider" in first_model
    assert "quality_score" in first_model
    assert "speed_score" in first_model
    assert "cost_score" in first_model
    assert "capabilities" in first_model


@pytest.mark.asyncio
async def test_task_analyze_preview(async_client: AsyncClient):
    response = await async_client.post(
        "/api/v1/tasks/analyze",
        json={"prompt": "Write a Python function to reverse a string."}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["task_type"] == "coding"
    assert "coding" in data["required_capabilities"]


@pytest.mark.asyncio
async def test_route_and_requests_history(async_client: AsyncClient):
    # 1. Submit a task
    route_resp = await async_client.post(
        "/api/v1/route",
        json={"prompt": "What is 2 + 2?"}
    )
    assert route_resp.status_code == 200
    data = route_resp.json()
    req_id = data["request_id"]
    assert req_id is not None
    assert data["provider_cost"] == 0.0

    # 2. Verify it shows up in history
    history_resp = await async_client.get("/api/v1/requests")
    assert history_resp.status_code == 200
    history = history_resp.json()
    assert history["count"] >= 1
    found = any(item["id"] == req_id for item in history["items"])
    assert found is True

    # 3. Verify single item inspector
    detail_resp = await async_client.get(f"/api/v1/requests/{req_id}")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["id"] == req_id
    assert "What is 2 + 2?" in detail["prompt"]


@pytest.mark.asyncio
async def test_analytics_endpoint(async_client: AsyncClient):
    # Ensure at least one request exists
    await async_client.post(
        "/api/v1/route",
        json={"prompt": "Analyze dataset anomalies."}
    )

    response = await async_client.get("/api/v1/analytics")
    assert response.status_code == 200
    analytics = response.json()
    assert analytics["total_requests"] >= 1
    assert "complexity_breakdown" in analytics
    assert "provider_distribution" in analytics
    assert "latency_by_model" in analytics


@pytest.mark.asyncio
async def test_providers_status_endpoint(async_client: AsyncClient):
    response = await async_client.get("/api/v1/providers/status")
    assert response.status_code == 200
    data = response.json()
    assert "providers" in data
    assert any(p["name"] == "mock" for p in data["providers"])


@pytest.mark.asyncio
async def test_configure_provider_endpoint(async_client: AsyncClient):
    # Test configuring groq provider with test key
    response = await async_client.post(
        "/api/v1/providers/configure",
        json={"provider": "groq", "api_key": "gsk_test123456789"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "configured"
    assert data["provider"] == "groq"
