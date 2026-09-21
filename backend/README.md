# ModelFlow Backend

The core routing intelligence, provider abstraction layer, task analyzer, and metrics persistence engine for ModelFlow.

## Technology Stack

- **Framework:** FastAPI (Python 3.11+)
- **ORM / Database:** SQLAlchemy 2.0 (Async) + aiosqlite / asyncpg + PostgreSQL
- **Validation:** Pydantic v2
- **Testing:** Pytest + Pytest-asyncio
- **HTTP Client:** HTTPX (Async)
- **Migrations:** Alembic

## Architecture Overview

```
[Incoming Request]
        │
        ▼
[Task Analyzer] (Detects category, complexity score [0.0 - 1.0], speed/quality/cost weights)
        │
        ▼
[Model Registry] (Loads active candidate models with quality, speed, cost, and capability metrics)
        │
        ▼
[Routing Engine] (Multi-objective optimization: score = w_q*Q + w_s*S + w_c*C + w_cap*Cap)
        │
        ▼
[Provider Abstraction] ────► [Groq / Gemini / OpenRouter]
        │                              │ (on 429 rate limit or outage)
        ▼                              ▼
 [Fallback Chain] ────────────► [Mock Provider (Always Available)]
        │
        ▼
[DB Persistence & Metrics] (Actual/simulated latency, standard cost savings, decision rationale)
```

## Running Locally

1. Create a virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # Linux/macOS:
   source .venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. Configure `.env` (optional free API keys):
   ```bash
   cp .env.example .env
   ```

4. Run migrations:
   ```bash
   alembic upgrade head
   ```

5. Start the FastAPI server:
   ```bash
   uvicorn backend.app.main:app --reload --port 8000
   ```

6. Open interactive API docs:
   - Swagger UI: `http://localhost:8000/docs`
   - ReDoc: `http://localhost:8000/redoc`

## Running Tests

```bash
pytest backend/tests -v
```
