# ModelFlow Routing Algorithm

ModelFlow's core value proposition is:

> **Don't use the most powerful AI for everything. Use the right AI for everything.**

This document explains the mathematical and architectural mechanics of the Task Analyzer and Routing Engine.

---

## 1. The Multi-Objective Scoring Equation

Every candidate model $m$ evaluated by the router receives a normalized composite score $S(m) \in [0.0, 1.0]$:

$$S(m) = w_q \cdot Q(m) + w_s \cdot Speed(m) + w_c \cdot Cost(m) + w_{cap} \cdot Cap(m, t)$$

Where:
- $Q(m) \in [0.0, 1.0]$: Relative model quality / accuracy benchmark rating.
- $Speed(m) \in [0.0, 1.0]$: Inverse latency benchmark score ($1.0 = \text{ultra-low latency} < 200\text{ms}$).
- $Cost(m) \in [0.0, 1.0]$: Cost efficiency score ($1.0 = \text{free tier / lowest cost}$).
- $Cap(m, t) \in [0.0, 1.0]$: Capability alignment between model $m$ and task requirements $t$.
- $w_q, w_s, w_c, w_{cap}$: Dynamic weights where $\sum w = 1.0$.

---

## 2. Dynamic Weight Adaptation by Complexity

ModelFlow adapts the objective weights depending on the detected task complexity:

### A. Low Complexity Tasks (e.g. "What is 2 + 2?")
*Goal: Fast answer, minimum compute waste.*
- **Speed Weight ($w_s$):** **0.40** (HIGH)
- **Cost Weight ($w_c$):** **0.35** (HIGH)
- **Quality Weight ($w_q$):** **0.15** (MEDIUM)
- **Capability Weight ($w_{cap}$):** **0.10** (LOW)

*Outcome:* Selected models are lightweight, high-throughput models (e.g. `llama-3.1-8b-instant`, `mock-fast-1`).

### B. Medium Complexity Tasks (e.g. "Write a Python function to remove duplicates from a list")
*Goal: Balanced code quality and reasonable latency.*
- **Quality Weight ($w_q$):** **0.35** (HIGH)
- **Speed Weight ($w_s$):** **0.25** (MEDIUM)
- **Cost Weight ($w_c$):** **0.20** (MEDIUM)
- **Capability Weight ($w_{cap}$):** **0.20** (MEDIUM)

*Outcome:* Selected models are balanced models with verified domain capability (e.g. `gemini-1.5-flash`, `mock-balanced-1`).

### C. High Complexity Tasks (e.g. "Analyze this dataset, identify anomalies, explain possible causes, and provide recommendations")
*Goal: Maximum reasoning depth, edge-case coverage, and synthesis.*
- **Quality Weight ($w_q$):** **0.45** (VERY HIGH)
- **Capability Weight ($w_{cap}$):** **0.35** (HIGH)
- **Speed Weight ($w_s$):** **0.10** (LOW)
- **Cost Weight ($w_c$):** **0.10** (LOW)

*Outcome:* Heavyweight reasoning models (e.g. `llama-3.3-70b-versatile`, `gemini-2.0-flash`, `mock-expert-1`).

---

## 3. Capability Alignment Function ($Cap(m, t)$)

Let $R$ be the set of capabilities required by task $t$ (e.g., `{"coding", "general"}`) and $C(m)$ be the capabilities supported by model $m$.

1. **Critical Domain Check:**
   If $R \setminus \{\text{"general"}\} \neq \emptyset$, the model **must** support the specialized domain (e.g., `coding` or `data_analysis`).
   If the model lacks the required domain capability:
   $$Cap(m, t) = 0.30 \quad (\text{Heavy penalty})$$

2. **Full Overlap Ratio:**
   $$Cap(m, t) = \frac{|R \cap C(m)|}{|R|}$$

---

## 4. Provider Availability Filter & Fallback

Before a model is selected:
1. The router queries the Provider Abstraction to verify if the provider is:
   - Configured (API key present in `.env`).
   - Active (not experiencing cooloff from an HTTP 429 rate limit).
   - Marked active in the registry.
2. If unconfigured or rate-limited, the model is marked `is_available = false` and disqualified from immediate selection.
3. If the primary selected model fails during execution:
   - The Orchestrator intercepts the error.
   - Activates the next highest-scoring available candidate.
   - Falls back safely to `MockProvider` if external APIs are exhausted.
   - The outcome transparently records:
     ```json
     {
       "fallback_used": true,
       "primary_provider": "gemini",
       "actual_provider": "mock"
     }
     ```

---

## 5. Cost Distinction & Savings Metric

- **Provider Cost:** `$0.00` within available free quota.
- **Estimated Standard Cost:**
  $$\text{Standard Cost} = \left(\frac{\text{Input Tokens}}{1000} \cdot \$0.0025\right) + \left(\frac{\text{Output Tokens}}{1000} \cdot \$0.0100\right)$$
- **Cost Savings:**
  $$\text{Savings} = \max(0, \text{Standard Cost} - \text{Provider Cost})$$
This allows organizations to measure exactly how much money they save by routing tasks to free or right-sized models rather than defaulting to commercial mega-models.
