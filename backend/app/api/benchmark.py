import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_optional_current_user
from app.models.user import User
from app.models.benchmark import BenchmarkExperiment, BenchmarkResult
from app.schemas.benchmark import (
    BenchmarkRequest,
    BenchmarkResponse,
    BenchmarkAlgorithmResult,
)
from app.services.benchmark import (
    generate_benchmark_dataset,
    execute_benchmark_run,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/benchmark", tags=["Benchmark Lab"])


@router.post(
    "/run",
    response_model=BenchmarkResponse,
    summary="Run experimental DAA complexity benchmark",
    description="Generates synthetic datasets across selected distributions and benchmarks execution time, character comparisons, and shift counts for the chosen string matching algorithms.",
)
def run_benchmark(
    payload: BenchmarkRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
) -> BenchmarkResponse:
    if payload.pattern_size > payload.text_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Pattern size ({payload.pattern_size}) cannot exceed text size ({payload.text_size}).",
        )

    if not payload.algorithms:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one algorithm must be selected for benchmarking.",
        )

    # 1. Generate synthetic dataset
    text, pattern = generate_benchmark_dataset(
        dataset_type=payload.dataset_type,
        text_size=payload.text_size,
        pattern_size=payload.pattern_size,
    )

    # 2. Execute selected algorithms and collect metrics
    results_data = execute_benchmark_run(
        text=text,
        pattern=pattern,
        algorithms=payload.algorithms,
    )

    if not results_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid algorithms could be executed. Please verify algorithm names.",
        )

    experiment_id: Optional[int] = None

    # 3. Save experiment and results to database
    try:
        experiment = BenchmarkExperiment(
            user_id=current_user.id if current_user else None,
            dataset_type=payload.dataset_type,
            text_size=payload.text_size,
            pattern_size=payload.pattern_size,
        )
        db.add(experiment)
        db.commit()
        db.refresh(experiment)
        experiment_id = experiment.id

        for res in results_data:
            bench_res = BenchmarkResult(
                experiment_id=experiment.id,
                algorithm=res["algorithm"],
                execution_time=res["execution_time"],
                comparisons=res["comparisons"],
                shifts=res["shifts"],
                matches=res["matches"],
            )
            db.add(bench_res)

        db.commit()
    except Exception:
        db.rollback()
        logger.exception(
            "Failed to persist BenchmarkExperiment (dataset_type=%s, text_size=%s, pattern_size=%s)",
            payload.dataset_type,
            payload.text_size,
            payload.pattern_size,
        )

    typed_results = [BenchmarkAlgorithmResult(**r) for r in results_data]

    return BenchmarkResponse(
        experiment_id=experiment_id,
        dataset_type=payload.dataset_type,
        text_size=payload.text_size,
        pattern_size=payload.pattern_size,
        results=typed_results,
    )
