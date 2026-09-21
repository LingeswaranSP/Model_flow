# ModelFlow REST API Reference

ModelFlow exposes an OpenAPI 3.1 compliant REST API. When running the backend, interactive documentation is available at `http://localhost:8000/docs`.

---

## Base URL
```text
http://localhost:8000/api/v1
```

---

## Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health, database connectivity, and provider status |
| `GET` | `/models` | List all models in registry with benchmark scores and capabilities |
| `POST` | `/route` | Route a user task, execute model inference, and record metrics |
| `POST` | `/tasks/analyze` | Preview task complexity and requirements without model execution |
| `GET` | `/requests` | Paginated request history with filters |
| `GET` | `/requests/{id}` | Inspect full details of a specific routed request |
| `GET` | `/analytics` | Aggregate cost savings, latency metrics, and complexity breakdowns |
| `GET` | `/providers/status` | Live status for all configured model providers |

---

## 1. System Health
### `GET /health`
Returns the status of the database connection, configured providers, and service environment.

#### Response (200 OK):
```json
{
  "status": "online",
  "app_name": "ModelFlow",
  "version": "0.1.0",
  "environment": "development",
  "database": "healthy",
  "default_provider": "mock",
  "providers_configured": 1,
  "total_providers": 4,
  "timestamp": "2026-09-21T12:30:00.000000"
}
```

---

## 2. Route Task
### `POST /route`
The core ModelFlow pipeline: analyzes task complexity, scores available models, executes inference via the optimal provider, handles fallbacks, and persists metrics.

#### Request Body:
```json
{
  "prompt": "Write a Python function to remove duplicates from a list.",
  "force_provider": null,
  "simulate_failure": false
}
```

#### Fields:
- `prompt` *(string, required)*: The input task or prompt.
- `force_provider` *(string, optional)*: Override router to force a specific provider (`mock`, `groq`, `gemini`, `openrouter`).
- `simulate_failure` *(boolean, optional)*: Injects an artificial primary failure to demonstrate the automated fallback mechanism.

#### Response (200 OK):
```json
{
  "request_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "prompt": "Write a Python function to remove duplicates from a list.",
  "response": "def remove_duplicates(items: list) -> list:\n    seen = set()\n    result = []\n    for item in items:\n        if item not in seen:\n            seen.add(item)\n            result.append(item)\n    return result",
  "task_analysis": {
    "task_type": "coding",
    "complexity": "medium",
    "complexity_score": 0.58,
    "quality_requirement": 0.85,
    "speed_requirement": 0.75,
    "cost_sensitivity": 0.70,
    "required_capabilities": ["general", "coding"],
    "rationale": "Classified as 'Coding' with MEDIUM complexity (score 0.58). moderate length; multi-clause composite requirements"
  },
  "selected_model": "Groq Llama 3.1 8B Instant (Free Tier)",
  "selected_provider": "groq",
  "fallback_used": false,
  "fallback_reason": null,
  "actual_provider": "groq",
  "actual_model": "llama-3.1-8b-instant",
  "provider_cost": 0.0,
  "provider_cost_label": "$0.00 (Free-tier usage)",
  "estimated_standard_cost": 0.00164,
  "cost_savings": 0.00164,
  "latency_ms": 284.5,
  "latency_is_simulated": false,
  "input_tokens": 15,
  "output_tokens": 160,
  "decision_reason": "Selected Groq Llama 3.1 8B Instant because the task is medium-complexity coding. The router balanced capability (20%) and quality (35%) with strong expected latency, providing the optimal task-specific tradeoff.",
  "candidate_evaluations": [
    {
      "model_id": "groq-llama-3.1-8b",
      "model_name": "Groq Llama 3.1 8B Instant (Free Tier)",
      "provider": "groq",
      "total_score": 0.8845,
      "quality_score": 0.82,
      "speed_score": 0.99,
      "cost_score": 1.0,
      "capability_score": 1.0,
      "score_type": "Prototype benchmark",
      "is_available": true,
      "availability_reason": "Available",
      "selected": true,
      "notes": "Cap match: 100%, Quality: 82%, Speed: 99%"
    }
  ],
  "status": "success",
  "created_at": "2026-09-21T12:30:00.000000"
}
```

---

## 3. Analyze Task (Preview)
### `POST /tasks/analyze`
Inspect how ModelFlow's Task Analyzer classifies an input prompt without generating an AI completion.

#### Request Body:
```json
{
  "prompt": "What is 2 + 2?"
}
```

#### Response (200 OK):
```json
{
  "task_type": "general_question",
  "complexity": "low",
  "complexity_score": 0.15,
  "quality_requirement": 0.65,
  "speed_requirement": 0.92,
  "cost_sensitivity": 0.90,
  "required_capabilities": ["general"],
  "rationale": "Classified as 'General Question' with LOW complexity (score 0.15). short query; simple factual question"
}
```

---

## 4. Model Registry
### `GET /models`
Returns all registered models with their quality, speed, cost benchmarks, and capability tags.

#### Query Parameters:
- `provider` *(string, optional)*: Filter by provider (`mock`, `groq`, `gemini`, `openrouter`).
- `active_only` *(boolean, default: true)*: Only return active models.

---

## 5. Request History
### `GET /requests`
Returns paginated logs of routed requests.

#### Query Parameters:
- `limit` *(int, default: 50, max: 200)*
- `offset` *(int, default: 0)*
- `complexity` *(string, optional)*: `low`, `medium`, or `high`
- `provider` *(string, optional)*: `mock`, `groq`, `gemini`, `openrouter`
- `fallback_only` *(boolean, default: false)*: Only return requests where a fallback was triggered.

### `GET /requests/{id}`
Returns complete detail for a single request, including raw prompt, response, tokens, and candidate evaluation matrix.

---

## 6. Analytics
### `GET /analytics`
Calculates aggregate KPI metrics and distributions across all recorded requests in the database.

#### Response (200 OK):
```json
{
  "total_requests": 42,
  "average_latency_ms": 320.4,
  "total_estimated_cost_saved": 0.1428,
  "fallback_rate_pct": 4.8,
  "complexity_breakdown": {
    "low": 18,
    "medium": 16,
    "high": 8
  },
  "provider_distribution": {
    "mock": 24,
    "groq": 14,
    "gemini": 4
  },
  "model_distribution": {
    "mock-fast-1": 16,
    "llama-3.1-8b-instant": 14,
    "mock-expert-1": 8,
    "gemini-1.5-flash": 4
  },
  "latency_by_model": {
    "mock-fast-1": 182.4,
    "llama-3.1-8b-instant": 290.1,
    "mock-expert-1": 654.2
  },
  "recent_activity_timeline": [
    {
      "date": "2026-09-21",
      "requests": 42,
      "cost_saved": 0.1428
    }
  ]
}
```

---

## 7. Provider Status
### `GET /providers/status`
Evaluates and returns live health, configuration, and rate-limit states for all supported providers.
