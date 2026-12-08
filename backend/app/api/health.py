from fastapi import APIRouter
from app.schemas.health import HealthCheckResponse

router = APIRouter()


@router.get(
    "/health",
    response_model=HealthCheckResponse,
    summary="Health Check",
    description="Returns the operational status of the Pattern Quest backend API.",
)
def get_health() -> HealthCheckResponse:
    return HealthCheckResponse(status="Pattern Quest backend running")
