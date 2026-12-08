import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_optional_current_user
from app.models.user import User
from app.models.algorithm_run import AlgorithmRun
from app.schemas.algorithm_run import AlgorithmRunRequest, AlgorithmExecutionResult
from app.services.algorithms import run_algorithm

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/algorithm", tags=["Algorithms"])


@router.post(
    "/run",
    response_model=AlgorithmExecutionResult,
    summary="Execute string matching algorithm",
    description="Executes Naive, KMP, Rabin-Karp, or Boyer-Moore algorithm and returns performance metrics, match indices, and detailed visualization steps. If authenticated, saves execution details to algorithm_runs.",
)
def run_string_algorithm(
    payload: AlgorithmRunRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> AlgorithmExecutionResult:
    try:
        result = run_algorithm(
            algorithm_name=payload.algorithm,
            text=payload.text,
            pattern=payload.pattern,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    # If user is authenticated, save record into algorithm_runs table
    if current_user:
        try:
            run_record = AlgorithmRun(
                user_id=current_user.id,
                algorithm_name=result["algorithm"],
                execution_time=result["execution_time"],
                comparisons=result["comparisons"],
                shifts=result["shifts"],
                matches=len(result["matches"]),
            )
            db.add(run_record)
            db.commit()
            db.refresh(run_record)
            result["saved_run_id"] = run_record.id
        except Exception:
            db.rollback()
            logger.exception(
                "Failed to persist AlgorithmRun for user_id=%s algorithm=%s",
                current_user.id,
                result.get("algorithm"),
            )

    return AlgorithmExecutionResult(**result)
