# ModelFlow Architecture

ModelFlow is an intelligent, cost-aware model routing layer designed to direct incoming tasks to the most appropriate AI model based on task complexity, provider capabilities, latency, quality benchmarks, and cost efficiency.

---

## 1. High-Level Architecture

```mermaid
graph TD
    User([User / API Client]) -->|Task Prompt| API[FastAPI Ingress Layer]
    API --> TA[Task Analyzer]
    
    subgraph "Intelligent Routing Layer"
        TA -->|Task Analysis & Complexity| RE[Routing Engine]
        MR[(Model Registry)] -->|Candidate Models & Metrics| RE
        RE -->|Ranked Candidates & Optimal Choice| ORCH[Routing Orchestrator]
    end

    subgraph "Provider Abstraction & Fallback Chain"
        ORCH -->|Primary Attempt| PA[Provider Abstraction]
        PA -.->|Option 1: Groq Cloud LPU| GROQ[Groq Provider]
        PA -.->|Option 2: Google AI Studio| GEMINI[Gemini Provider]
        PA -.->|Option 3: OpenRouter Free| ORP[OpenRouter Provider]
        
        GROQ -->|Rate Limit / Error| FB[Fallback Handler]
        GEMINI -->|Rate Limit / Error| FB
        ORP -->|Rate Limit / Error| FB
        FB -->|Guaranteed Fallback| MOCK[Mock Provider]
    end

    subgraph "Metrics & Persistence"
        GROQ --> METRICS[Metrics & Cost Engine]
        GEMINI --> METRICS
        ORP --> METRICS
        MOCK --> METRICS
        METRICS --> DB[(PostgreSQL / SQLite Database)]
    end

    ORCH -->|Explainable Decision & Generated Output| User
```

---

## 2. Core Subsystems

### A. Task Analyzer (`backend/app/services/task_analyzer.py`)
- Evaluates user prompts using linguistic heuristics, syntax patterns, domain indicators, and imperative action density.
- Categorizes tasks into domains: `general_question`, `coding`, `reasoning`, `data_analysis`, `summarization`, `translation`, `classification`, `creative_writing`.
- Calculates a normalized **Complexity Score** $[0.0, 1.0]$ and categorizes into `low`, `medium`, or `high`.
- Dynamically derives quality, speed, and cost-sensitivity requirements.

### B. Routing Engine (`backend/app/services/routing_engine.py`)
- Evaluates active candidate models from the registry using a multi-objective scoring formula:
  $$\text{Score} = w_{\text{quality}} \cdot Q + w_{\text{speed}} \cdot S + w_{\text{cost}} \cdot C + w_{\text{cap}} \cdot \text{Cap}$$
- Dynamic weight distribution:
  - **Low Complexity (e.g. 2 + 2):** Prioritizes Speed (40%) and Cost (35%).
  - **Medium Complexity (e.g. Python list dedup):** Balanced Quality (35%), Speed (25%), and Capability (20%).
  - **High Complexity (e.g. Anomaly diagnosis):** Heavily prioritizes Quality (45%) and Capability (35%).
- Generates an explainable human-readable decision narrative explaining the exact tradeoffs considered.

### C. Provider Abstraction (`backend/app/providers/`)
- Unified abstract base class `ModelProvider` with `async generate(prompt, model, **kwargs) -> ProviderResponse`.
- Implements concrete adapters:
  - `MockProvider`: Always available offline with realistic domain responses and simulated latencies.
  - `GeminiProvider`: Google AI Studio REST API (`gemini-1.5-flash`, `gemini-2.0-flash`).
  - `GroqProvider`: Groq Cloud LPU inference (`llama-3.1-8b-instant`, `llama-3.3-70b-versatile`).
  - `OpenRouterProvider`: OpenRouter Free Tier (`meta-llama/llama-3.2-3b-instruct:free`, `qwen/qwen-2.5-coder-32b-instruct:free`).

### D. Automatic Fallback Chain (`backend/app/services/orchestrator.py`)
- Free APIs are subject to transient rate limits (HTTP 429), daily token exhaustion, or cold outages.
- The Orchestrator constructs a tiered fallback queue:
  1. Primary optimal candidate.
  2. Alternative available candidates from different providers.
  3. Ultimate fallback to `MockProvider`.
- Fallback is 100% transparent: `fallback_used: true`, `primary_provider`, and `actual_provider` are recorded and displayed to the user.

### E. Metrics & Cost Engine (`backend/app/utils/cost_calculator.py`)
- Distinguishes between actual direct provider cost ($0.00 for free tier usage) and commercial benchmark value.
- Computes real dollar savings achieved against standard commercial LLM pricing (e.g., GPT-4o benchmark of $2.50 / $10.00 per 1M tokens).
- Tracks live measured latency (`perf_counter()`) and flags simulated responses.

### F. Frontend Dashboard (`frontend/`)
- Modern React + TypeScript + Vite + Tailwind CSS SPA.
- Interactive playground with 1-click demo scenario buttons.
- Real-time provider health badges.
- Comprehensive model comparison matrix.
- Analytics charts powered by Recharts.
- Historical request log with deep inspector modal.
