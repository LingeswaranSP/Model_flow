# ModelFlow Production & Deployment Guide

This guide describes how to deploy ModelFlow using Docker Compose or cloud container environments.

---

## 1. Docker Compose Deployment

The provided `docker-compose.yml` configures a complete multi-container stack:
- **`frontend`**: Nginx serving the production Vite React build and reverse-proxying `/api` requests to the backend.
- **`backend`**: FastAPI application running on Uvicorn.
- **`postgres`**: PostgreSQL 16 database with persistent volume.
- **`redis`**: Redis 7 cache and rate-limit broker.

### Quickstart
```bash
# 1. Clone repository
git clone https://github.com/your-org/modelflow.git
cd modelflow

# 2. Configure environment variables
cp .env.example .env
# Edit .env to add your free API keys if desired

# 3. Build and launch containers
docker compose up --build -d

# 4. View logs
docker compose logs -f
```

The application will be accessible at:
- **Frontend Dashboard:** `http://localhost:5173` or `http://localhost:3000`
- **Backend API:** `http://localhost:8000`
- **API Documentation:** `http://localhost:8000/docs`

To stop the containers:
```bash
docker compose down
```

---

## 2. Production Security Checklist

1. **API Keys Isolation:**
   - Provider API keys (`GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`) must exist **strictly in backend server environments**.
   - They must never be injected into frontend build arguments, client bundles, or version control.
2. **CORS Origins:**
   - In production, restrict `CORS_ORIGINS` in `.env` to your exact production domain (e.g. `https://modelflow.yourdomain.com`).
3. **Database Security:**
   - Change the default `POSTGRES_PASSWORD` in `.env` and `docker-compose.yml`.
   - Never expose port `5432` publicly in cloud deployments.
4. **SSL / TLS Termination:**
   - Deploy behind a reverse proxy or ingress controller (such as Cloudflare, Traefik, or AWS ALB) enforcing HTTPS.

---

## 3. Cloud Container Deployments (AWS / GCP / Render / Fly.io)

### Backend Container:
- Base image: `python:3.11-slim`
- Build command: `docker build -t modelflow-backend -f backend/Dockerfile .`
- Command: `uvicorn backend.app.main:app --host 0.0.0.0 --port 8000`
- Required Env Vars: `DATABASE_URL`, `CORS_ORIGINS`, provider keys.

### Frontend Container:
- Multi-stage build with Node 20 and Nginx.
- Build command: `docker build -t modelflow-frontend -f frontend/Dockerfile .`
- Automatically routes all `/api/` traffic to the backend host.
