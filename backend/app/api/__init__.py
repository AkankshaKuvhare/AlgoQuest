from fastapi import APIRouter
from app.api import health, auth, algorithms, benchmark

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(algorithms.router)
api_router.include_router(benchmark.router)

__all__ = ["api_router"]
