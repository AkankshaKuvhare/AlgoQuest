from datetime import datetime, timezone
import logging
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.api.deps import get_db
from app.schemas.health import HealthCheckResponse

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get(
    "/health",
    response_model=HealthCheckResponse,
    summary="Health Check",
    description="Returns the operational status of the Pattern Quest backend API and database connectivity.",
)
def get_health(db: Session = Depends(get_db)) -> HealthCheckResponse:
    db_status = "connected"
    overall_status = "ok"

    try:
        db.execute(text("SELECT 1"))
    except Exception:
        logger.exception("Health check database connectivity probe failed")
        db_status = "unavailable"
        overall_status = "degraded"

    return HealthCheckResponse(
        status=overall_status,
        database=db_status,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
