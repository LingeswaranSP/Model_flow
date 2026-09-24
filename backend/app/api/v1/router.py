from fastapi import APIRouter
from backend.app.api.v1.health import router as health_router
from backend.app.api.v1.models import router as models_router
from backend.app.api.v1.route import router as route_router
from backend.app.api.v1.requests import router as requests_router
from backend.app.api.v1.conversations import router as conversations_router
from backend.app.api.v1.analytics import router as analytics_router
from backend.app.api.v1.providers import router as providers_router
from backend.app.api.v1.auth import router as auth_router

api_v1_router = APIRouter()

api_v1_router.include_router(health_router)
api_v1_router.include_router(models_router)
api_v1_router.include_router(route_router)
api_v1_router.include_router(conversations_router)
api_v1_router.include_router(requests_router)
api_v1_router.include_router(analytics_router)
api_v1_router.include_router(providers_router)
api_v1_router.include_router(auth_router)
