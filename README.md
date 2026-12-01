# ModelFlow — Intelligent AI Model Routing Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React_19-61DAFB.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6.svg)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38B2AC.svg)](https://tailwindcss.com)

ModelFlow routes prompts to AI models by weighing task complexity, model capability, latency, and cost. The dashboard shows why a model was selected and lets you inspect conversation history, routing decisions, and usage metrics.

Start with the built-in mock provider to explore routing and failover without API keys. Connect Gemini, Groq, or OpenRouter when you want to send requests to a live provider.

[Quickstart](#quickstart) · [API reference](docs/api.md) · [Routing algorithm](docs/routing-algorithm.md)

## Features

* **Task analysis** uses rules to categorize the prompt and estimate its complexity on a 0–1 scale.
* **Model scoring** weighs response quality, speed, cost, and capability fit according to the estimated task complexity.
* **Routing explanations** show why the engine selected a model.
* **Mock mode** simulates model responses, latency, and cost without external API keys.
* **Provider integrations** include Gemini, Groq, and OpenRouter. Available models and limits depend on each provider.
* **Provider fallback** handles rate limits and provider outages by trying an alternative provider or the built-in mock provider.
* **Cost and latency metrics** show observed latency and compare estimated costs against commercial baselines.
* **Analytics** show task complexity, usage by provider and model, and latency trends.
* **Request history** lets you search and filter past requests and inspect candidate scores.

---

## 📐 System Architecture

```mermaid
graph TD
    User([User / Web Dashboard]) -->|1. Submit Task Prompt| API[FastAPI Gateway]
    
    subgraph "ModelFlow Core Pipeline"
        API --> TA[Task Analyzer]
        TA -->|Task category and complexity score| RE[Routing Engine]
        
        MR[(Model Registry)] -->|Candidate Benchmarks & Capabilities| RE
        RE -->|Multi-Objective Scoring & Winner Selection| ORCH[Routing Orchestrator]
    end

    subgraph "Provider Layer & Failover Chain"
        ORCH --> PA[Provider Abstraction]
        PA -.->|Option A| GROQ[Groq Cloud API]
        PA -.->|Option B| GEMINI[Google Gemini API]
        PA -.->|Option C| OPENROUTER[OpenRouter Free Tier]
        
        GROQ -->|429 Rate Limit / Outage| FB[Fallback Handler]
        GEMINI -->|429 Rate Limit / Outage| FB
        OPENROUTER -->|429 Rate Limit / Outage| FB
        FB -->|Mock fallback| MOCK[Mock Provider]
    end

    subgraph "Observability & Database"
        GROQ --> METRICS[Cost & Latency Engine]
        GEMINI --> METRICS
        OPENROUTER --> METRICS
        MOCK --> METRICS
        METRICS --> DB[(PostgreSQL / SQLite Database)]
    end

    ORCH -->|Response and routing rationale| User
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Backend** | Python 3.11+, FastAPI | High-performance asynchronous REST API |
| **Data Validation** | Pydantic v2 | Strict schema validation and typing |
| **ORM & Database** | SQLAlchemy 2.0 (Async), PostgreSQL / SQLite | Data persistence, metrics, and models registry |
| **Migrations** | Alembic | Database schema version control |
| **HTTP Client** | HTTPX (Async) | Asynchronous communication with external AI providers |
| **Testing** | Pytest, Pytest-asyncio | Unit, provider, routing, and integration testing |
| **Frontend** | React 19, TypeScript, Vite | Modern reactive user dashboard |
| **Styling** | Tailwind CSS | Clean dark-mode utility-first styling |
| **Charts** | Recharts | Interactive data visualization for analytics |
| **Icons** | Lucide React | Modern iconography |
| **Containerization** | Docker, Docker Compose | Multi-container orchestration (Backend, Frontend, Postgres, Redis) |

---

## Quickstart

Clone the repository first.

```shell
git clone https://github.com/LingeswaranSP/Model_flow.git
cd Model_flow
```

### Docker Compose

With Docker running, start the stack from the repository root. Compose starts the API, dashboard, PostgreSQL, and Redis.

```shell
docker compose up --build
```

Open the [dashboard](http://localhost:5173) or [Swagger UI](http://localhost:8000/docs). Use `docker compose down` to stop the stack.

### Local development

You need Python 3.11+ and Node.js 22 or newer. The example environment uses SQLite and the mock provider.

From the repository root, set up and start the API in PowerShell.

```powershell
Copy-Item .env.example .env
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --port 8000
```

On macOS or Linux, use `cp .env.example .env` and `.venv/bin/python` in place of the PowerShell equivalents.

Start the frontend in a second terminal from the repository root.

```shell
cd frontend
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite proxies `/api` requests to the backend on port 8000.

### Windows launcher

Run [start.bat](start.bat) from the repository root to launch the dashboard. It uses Docker when available. For the Python and Node.js fallback, install the frontend dependencies with `npm ci` in `frontend` before the first launch. Run [stop.bat](stop.bat) to stop the services.

## Optional provider configuration

For live requests, copy [.env.example](.env.example) to `.env` if you have not already done so. Set `GEMINI_API_KEY`, `GROQ_API_KEY`, or `OPENROUTER_API_KEY` for the providers you want to enable, and restart the backend. Keep `.env` out of version control.

For a local demo without credentials, keep `DEFAULT_PROVIDER=mock` and leave the provider keys empty.

## Try the routing playground

Compare a simple arithmetic question, a Python coding task, and a dataset analysis request. The routing rationale shows how the scoring priorities change with task complexity. Use **Simulate Primary Failure** in the playground to inspect the fallback behavior.

## 📊 API Documentation

Interactive OpenAPI documentation is generated automatically by FastAPI at `/docs`.

Key endpoints:
* `POST /api/v1/route`: Main routing pipeline.
* `POST /api/v1/tasks/analyze`: Preview task complexity and requirements without model execution.
* `GET  /api/v1/models`: List all active models in registry with benchmark scores.
* `GET /api/v1/conversations` — List conversations.
* `GET /api/v1/requests` — List routed requests.
* `GET  /api/v1/requests/{id}`: Detailed inspection of a specific routed request.
* `GET  /api/v1/analytics`: Aggregate statistics (cost saved, average latency, complexity breakdown).
* `GET  /api/v1/providers/status`: Live availability of Mock, Gemini, Groq, and OpenRouter.
* `GET  /api/v1/health`: System health and database connectivity.

For detailed request and response payload schemas, see [docs/api.md](docs/api.md).

---

## 🧪 Testing

ModelFlow includes a comprehensive automated test suite testing:
1. **Task Analyzer:** Validates simple, coding, complex reasoning, and summarization tasks.
2. **Routing Engine:** Confirms simple tasks prefer fast/cheap models and complex tasks prefer high-capability models.
3. **Provider Abstraction:** Tests Mock provider generation, latency simulation, and failure injection.
4. **Fallback Mechanism:** Verifies that primary failures trigger seamless fallback and record `fallback_used: true`.
5. **Cost Calculation:** Validates free-tier `$0.00` representation and commercial baseline savings calculation.
6. **API Integration:** Tests all REST endpoints against an in-memory test database.

Run the test suite:
```bash
python -m pytest backend/tests -v
```

---

## 🔧 Troubleshooting

| Issue | Cause | Solution |
|---|---|---|
| **External provider shows "Not Configured"** | Missing API key in `.env` | Add the key to `.env` or run in Mock Mode. Mock Mode requires no keys. |
| **Provider shows "Rate Limited"** | The provider's request limit was reached | Check provider status and try again after the limit resets. ModelFlow can route to a fallback provider. |
| **Database connection error** | PostgreSQL container not ready or invalid URL | SQLite works out of the box (`sqlite+aiosqlite:///./modelflow.db`). For PostgreSQL, check `docker compose ps`. |
| **Frontend cannot reach backend** | Backend server not running or CORS blocked | Ensure backend is running on port 8000 and `CORS_ORIGINS` in `.env` includes `http://localhost:5173`. |
| **Docker build fails** | Docker daemon is not running | Start Docker Desktop or run directly using Python and Vite locally. |

---

## 🗺️ Roadmap

- [ ] **ML Task Classifier:** Replace rule-based analyzer with a fine-tuned lightweight ONNX/DistilBERT intent classifier.
- [ ] **Dynamic Provider Benchmarking:** Automatically adjust speed and quality scores based on rolling P95 latency and user feedback.
- [ ] **Custom Rate Limit Throttling:** Token bucket rate limiters managed via Redis.
- [ ] **Streaming Responses (SSE):** Server-Sent Events for real-time model output streaming in the dashboard.
- [ ] **Self-Hosted Local LLM Support:** Native Ollama and vLLM provider integrations.

---

## 📄 Documentation Links

- [System Architecture](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [Routing Algorithm & Math](docs/routing-algorithm.md)
- [Free Providers & Quotas Guide](docs/free-providers.md)
- [Local Development Guide](docs/development.md)
- [Production & Deployment Guide](docs/deployment.md)

---

## 📜 License

ModelFlow is open-source software licensed under the [MIT License](LICENSE).
