# ModelFlow — Intelligent AI Model Routing Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React_19-61DAFB.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6.svg)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38B2AC.svg)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/Tests-Pytest_Passing-success.svg)](#testing)

> **"Don't use the most powerful AI for everything. Use the right AI for everything."**

**ModelFlow** is an intelligent AI model routing layer. Instead of defaulting every user prompt to an expensive, high-latency mega-model, ModelFlow dynamically analyzes task complexity, scores model capabilities, evaluates latency and cost tradeoffs, and routes the request to the optimal model — utilizing **free-tier and open-weight APIs** for accessible prototyping and zero-cost local development.

---

## 🚀 Key Features

* **Intelligent Task Analysis:** Evaluates prompt semantics, vocabulary, action verbs, and instruction depth to categorize tasks (Coding, Data Analysis, Reasoning, Summarization, etc.) and compute a continuous **Complexity Score** `[0.0 - 1.0]`.
* **Multi-Objective Routing Engine:** Calculates a weighted composite score balancing Quality, Speed, Cost, and Capability alignment specifically tuned to task complexity.
* **Explainable Routing Decisions:** Provides human-readable rationales explaining *why* a particular model was selected over alternatives.
* **Zero-Config Mock Mode (Mandatory):** ModelFlow runs 100% out of the box with zero external API keys. It simulates different model capabilities, realistic latencies, and costs.
* **Multi-Provider Free-Tier Support:** Seamlessly connects to free-tier APIs from **Google Gemini**, **Groq Cloud**, **OpenRouter**, and built-in **Mock Mode**.
* **Automatic Fallback & Failover:** If an external API encounters a rate limit (HTTP 429), quota exhaustion, or outage, ModelFlow automatically falls back to alternative providers or Mock Mode without failing the user's request.
* **Cost & Latency Observability:** Clearly distinguishes between `$0.00` free-tier usage and estimated standard commercial costs, reporting actual dollar savings against commercial LLM baselines.
* **Analytics Observatory:** Live dashboards visualizing task complexity breakdowns, provider and model usage volumes, and average latency trends.
* **Auditable Request History:** Filterable and searchable trace log with an inspector modal for full candidate score matrices.

---

## 📐 System Architecture

```mermaid
graph TD
    User([User / Web Dashboard]) -->|1. Submit Task Prompt| API[FastAPI Gateway]
    
    subgraph "ModelFlow Core Pipeline"
        API --> TA[Task Analyzer]
        TA -->|Domain, Complexity [0.0-1.0], Target Weights| RE[Routing Engine]
        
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
        FB -->|Guaranteed Fallback| MOCK[Mock Provider]
    end

    subgraph "Observability & Database"
        GROQ --> METRICS[Cost & Latency Engine]
        GEMINI --> METRICS
        OPENROUTER --> METRICS
        MOCK --> METRICS
        METRICS --> DB[(PostgreSQL / SQLite Database)]
    end

    ORCH -->|Decision Rationale, Metrics & Response| User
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

## ⚡ Quickstart

### Prerequisites
- Python 3.11+
- Node.js 18+ (Node 20+ recommended)
- Git
- *(Optional)* Docker & Docker Compose

### 🎯 1-Click Launch (Windows)

Double-click **`start.bat`** in the project directory or double-click the **ModelFlow** desktop shortcut:
- Automatically detects Docker (or falls back seamlessly to Python + Node).
- Initializes configuration and seeds model benchmarks.
- Opens **`http://localhost:5173`** directly in your default browser.
- To stop all services anytime, double-click **`stop.bat`**.

---

### Option 1: Running with Docker Compose (Multi-Container)

Start the entire stack (PostgreSQL, Redis, Backend, Frontend) with a single command:

```bash
# 1. Clone repository
git clone https://github.com/your-org/modelflow.git
cd modelflow

# 2. Configure environment
cp .env.example .env

# 3. Launch Docker Compose
docker compose up --build
```

- **Frontend Dashboard:** [http://localhost:5173](http://localhost:5173)
- **Backend API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Backend Health Check:** [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

---

### Option 2: Local Development (Without Docker)

ModelFlow works out of the box with SQLite if PostgreSQL is not installed locally.

#### 1. Backend Setup
```bash
# In project root
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# Copy environment variables
cp .env.example .env

# Ensure tables and seed models exist
python scripts/seed_db.py

# Start FastAPI server
uvicorn backend.app.main:app --reload --port 8000
```

#### 2. Frontend Setup (In a new terminal)
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 Free API Configuration (Optional)

ModelFlow works **100% out of the box in Mock Mode without any API keys**. To connect live free-tier providers, configure the following in your `.env` file:

```env
# Google AI Studio (Free Tier)
# Get key: https://aistudio.google.com/
GEMINI_API_KEY=your_gemini_api_key_here

# Groq Cloud (Free Tier)
# Get key: https://console.groq.com/keys
GROQ_API_KEY=your_groq_api_key_here

# OpenRouter (Free Models)
# Get key: https://openrouter.ai/keys
OPENROUTER_API_KEY=your_openrouter_api_key_here

# Default fallback provider
DEFAULT_PROVIDER=mock
```

> **Security Guarantee:** API keys are read strictly by the backend server via `.env`. They are never passed to the browser or embedded into client-side bundles.

---

## 🧪 Demo Scenarios

ModelFlow includes 3 instant demo presets in the dashboard:

| Scenario | Task Prompt | Detected Complexity | Expected Routing Decision |
|---|---|---|---|
| **Task 1** | `"What is 2 + 2?"` | **Low** (Score: ~0.15) | Prioritizes **Speed & Cost**. Routes to lightweight fast models (e.g. Groq `llama-3.1-8b-instant` or `mock-fast-1`). |
| **Task 2** | `"Write a Python function that finds duplicate elements in a list."` | **Medium** (Score: ~0.58) | Balances **Quality & Speed**. Routes to coding-capable models (e.g. Gemini `gemini-1.5-flash` or `mock-balanced-1`). |
| **Task 3** | `"Analyze this dataset, identify anomalies, explain possible causes, and provide recommendations."` | **High** (Score: ~0.85) | Prioritizes **High Quality & Reasoning**. Routes to flagship models (e.g. Groq `llama-3.3-70b-versatile` or `mock-expert-1`). |

### Testing Provider Fallback in Real Time
Check the **"Simulate Primary Failure"** checkbox in the playground. ModelFlow will simulate a primary provider outage and demonstrate automatic failover in the UI with a detailed `fallback_used: true` explanation banner.

---

## 📊 API Documentation

Interactive OpenAPI documentation is generated automatically by FastAPI at `/docs`.

Key endpoints:
* `POST /api/v1/route`: Main routing pipeline.
* `POST /api/v1/tasks/analyze`: Preview task complexity and requirements without model execution.
* `GET  /api/v1/models`: List all active models in registry with benchmark scores.
* `GET  /api/v1/requests`: Paginated request history log.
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
pytest backend/tests -v
```

---

## 🔧 Troubleshooting

| Issue | Cause | Solution |
|---|---|---|
| **External provider shows "Not Configured"** | Missing API key in `.env` | Add the key to `.env` or run in Mock Mode. Mock Mode requires no keys. |
| **Provider shows "Rate Limited"** | Free quota / RPM limit reached | ModelFlow automatically cools off for 60s and routes to fallback providers. |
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
