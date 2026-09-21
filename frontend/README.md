# ModelFlow Frontend Dashboard

The user-facing interactive routing dashboard, playground, analytics observatory, and audit log for ModelFlow.

## Technology Stack

- **Framework:** React 19 + TypeScript
- **Bundler / Tooling:** Vite 6
- **Styling:** Tailwind CSS 3
- **Icons:** Lucide React
- **Data Visualization:** Recharts

## Features

1. **Router Playground:**
   - Enter arbitrary tasks or select from low-, medium-, and high-complexity quick presets.
   - Automatic optimal model selection with transparent reason narrative.
   - Real-time provider fallback testing with the "Simulate Primary Failure" toggle.
   - Detailed model comparison matrix displaying all candidate scores, capabilities, and availability reasons.
2. **Metrics Bar:**
   - Cost saved ($0.00 free tier vs standard commercial API benchmarks).
   - Real measured vs simulated latency.
   - Prototype quality benchmark rating.
   - Token statistics.
3. **Analytics Observatory:**
   - Request counts, average latency, total cost saved, fallback rate.
   - Task complexity pie chart, provider volume bar chart, and model latency charts.
4. **Request History & Inspector:**
   - Filterable historical trace of all processed prompts.
   - Inspector modal revealing prompt, response, tokens, costs, and full candidate scoring breakdown.
5. **Provider Status Grid:**
   - Real-time status for Gemini, Groq, OpenRouter, and Mock providers.
   - Supported models and official documentation links.

## Development

```bash
# In the frontend directory
npm install
npm run dev
```

Dashboard will be accessible at: `http://localhost:5173` (proxies `/api` to `http://localhost:8000`).

## Production Build

```bash
npm run build
```
Outputs static assets into `dist/`.
