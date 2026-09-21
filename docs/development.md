# ModelFlow Development Guide

This guide walks you through setting up ModelFlow for local development, adding custom providers, registering new models, and running tests.

---

## 1. Prerequisites

- **Python:** 3.11+
- **Node.js:** 18+ (Node 20+ recommended)
- **Git**
- Optional: Docker & Docker Compose (if using PostgreSQL and Redis)

---

## 2. Quick Local Setup

### Step A: Clone & Environment Setup
```bash
git clone https://github.com/your-org/modelflow.git
cd modelflow

# Copy environment variables
cp .env.example .env
```

### Step B: Backend Setup
```bash
# Create and activate virtual environment
python -m venv .venv
# On Windows PowerShell:
.venv\Scripts\Activate.ps1
# On Linux / macOS:
source .venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# Run initial database setup
python scripts/seed_db.py

# Run migrations (optional if using SQLite)
alembic upgrade head

# Start backend server
uvicorn backend.app.main:app --reload --port 8000
```
The backend will be running at `http://localhost:8000`.  
Swagger UI is available at `http://localhost:8000/docs`.

### Step C: Frontend Setup
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend dashboard will be available at `http://localhost:5173`.

---

## 3. How to Add a New Model Provider

ModelFlow's provider architecture is strictly modular:

1. **Subclass `ModelProvider`:**  
   Create `backend/app/providers/my_provider.py`:
   ```python
   from backend.app.providers.base import ModelProvider, ProviderResponse

   class MyProvider(ModelProvider):
       @property
       def provider_name(self) -> str:
           return "myprovider"

       @property
       def display_name(self) -> str:
           return "My Custom Provider"

       def is_configured(self) -> bool:
           return bool(settings.MY_PROVIDER_API_KEY)

       def get_status(self) -> str:
           return "Available" if self.is_configured() else "Not Configured"

       async def generate(self, prompt: str, model: str, **kwargs) -> ProviderResponse:
           # Call external API...
           return ProviderResponse(
               text=result_text,
               model=model,
               provider="myprovider",
               input_tokens=in_tokens,
               output_tokens=out_tokens,
               latency_ms=elapsed_ms
           )
   ```

2. **Register in `ProviderRegistry`:**  
   In `backend/app/providers/registry.py`, add your provider instance to `self._providers`.

3. **Add Models to Seed Registry:**  
   In `backend/app/core/seed.py`, append candidate model records with appropriate capability tags and prototype benchmark scores.

---

## 4. Running the Test Suite

ModelFlow comes with comprehensive unit and integration tests covering the task analyzer, routing engine, providers, fallback mechanisms, cost calculations, and API endpoints:

```bash
# Run pytest with verbose output
pytest backend/tests -v

# Run with test coverage
pytest backend/tests --cov=backend/app
```
