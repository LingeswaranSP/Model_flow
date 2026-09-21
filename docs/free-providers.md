# ModelFlow Free Providers Guide

This guide details the free-tier API providers supported by ModelFlow, their official documentation, configuration requirements, quotas, limitations, and fallback behaviors.

> **Important Note on Free Tiers:**  
> Free-tier quotas, rate limits, model availability, and pricing tiers change frequently across AI providers. Do not assume any external API is permanently free. ModelFlow is architected with a provider abstraction so that providers and models can be modified via configuration without altering the routing engine.

---

## Provider Matrix

| Provider | Official Docs | Environment Variable | Models Supported | Free Tier Limits (Approx.) |
|---|---|---|---|---|
| **Mock Provider** | Built-in | None required | `mock-fast-1`, `mock-balanced-1`, `mock-expert-1` | Unlimited offline |
| **Google Gemini API** | [Google AI Studio Docs](https://ai.google.dev/gemini-api/docs) | `GEMINI_API_KEY` | `gemini-1.5-flash`, `gemini-2.0-flash`, `gemini-1.5-flash-8b` | ~15 RPM, 1M TPM (Free Tier) |
| **Groq Cloud API** | [Groq Cloud Console](https://console.groq.com/docs) | `GROQ_API_KEY` | `llama-3.1-8b-instant`, `llama-3.3-70b-versatile`, `gemma2-9b-it` | Up to 30 RPM, generous daily token allowances |
| **OpenRouter** | [OpenRouter Docs](https://openrouter.ai/docs) | `OPENROUTER_API_KEY` | `meta-llama/llama-3.2-3b-instruct:free`, `qwen/qwen-2.5-coder-32b-instruct:free` | Free models end in `:free`, subject to community limits |

---

## 1. Mock Provider (Built-in)
- **Official Documentation:** Built-in to ModelFlow.
- **Required Environment Variable:** None. Always active.
- **Supported Models:**
  - `mock-fast-1`: Ultra-fast simulated LPU inference (~180ms).
  - `mock-balanced-1`: Balanced general & coding model (~350ms).
  - `mock-expert-1`: Deep reasoning & anomaly analysis model (~650ms).
- **Free-Tier Availability:** 100% available offline, zero cost, no rate limits.
- **Known Limitations:** Generates realistic domain-specific synthetic responses; does not connect to live Internet.
- **Fallback Behavior:** Acts as the ultimate fail-safe. If any external provider hits a rate limit (HTTP 429) or network timeout, requests gracefully route here.

---

## 2. Google Gemini API
- **Official Documentation:** [https://ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs)
- **API Key Creation:** [https://aistudio.google.com/](https://aistudio.google.com/)
- **Required Environment Variable:** `GEMINI_API_KEY`
- **Supported Models:**
  - `gemini-1.5-flash`: Fast, multimodal model with a 1M token context window.
  - `gemini-2.0-flash`: Next-gen Flash with enhanced coding and reasoning speed.
  - `gemini-1.5-flash-8b`: Lightweight model for high-frequency queries.
- **Free-Tier Availability:**
  Google AI Studio offers a free tier for developers with rate limits (typically up to 15 Requests Per Minute and 1,500 Requests Per Day). User prompts may be used to improve Google products under free tier terms.
- **Known Limitations:**
  - Strict RPM caps under heavy traffic.
  - Geographically restricted in select jurisdictions.
- **Fallback Behavior:**
  On HTTP 429 or quota exhaustion, ModelFlow places Gemini in a 60-second cooloff state, marks it as `Rate Limited`, and seamlessly fails over to Groq or Mock.

---

## 3. Groq Cloud API
- **Official Documentation:** [https://console.groq.com/docs](https://console.groq.com/docs)
- **API Key Creation:** [https://console.groq.com/keys](https://console.groq.com/keys)
- **Required Environment Variable:** `GROQ_API_KEY`
- **Supported Models:**
  - `llama-3.1-8b-instant`: Ultra-fast inference (>500 tokens/sec) on LPUs.
  - `llama-3.3-70b-versatile`: High-reasoning open weights model.
  - `gemma2-9b-it`: Google Gemma 2 9B instruction-tuned.
- **Free-Tier Availability:**
  Groq offers a free developer tier with generous token buckets (RPM / RPD limits depending on model size).
- **Known Limitations:**
  - 70B models have lower tokens-per-minute ceilings than 8B models.
- **Fallback Behavior:**
  If Groq returns HTTP 429, ModelFlow logs the error and routes the task to Gemini or the Mock provider.

---

## 4. OpenRouter Free Models
- **Official Documentation:** [https://openrouter.ai/docs](https://openrouter.ai/docs)
- **API Key Creation:** [https://openrouter.ai/keys](https://openrouter.ai/keys)
- **Required Environment Variable:** `OPENROUTER_API_KEY`
- **Supported Models:**
  - Models with `:free` suffix, such as:
    - `meta-llama/llama-3.2-3b-instruct:free`
    - `qwen/qwen-2.5-coder-32b-instruct:free`
    - `google/gemini-2.0-flash-exp:free`
- **Free-Tier Availability:**
  OpenRouter aggregates free endpoints hosted by community providers and open-source infrastructure.
- **Known Limitations:**
  - Free models may experience queue delays during peak hours.
  - Providers hosting free models may periodically rotate or change availability.
- **Fallback Behavior:**
  If a free model is temporarily busy or returns HTTP 429, the router fails over to the next candidate model or Mock.
