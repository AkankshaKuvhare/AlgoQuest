from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class BenchmarkRequest(BaseModel):
    text_size: int = Field(
        10000,
        ge=10,
        le=100000,
        description="Length of synthetic text to generate (10 to 100,000)",
    )
    pattern_size: int = Field(
        20,
        ge=1,
        le=1000,
        description="Length of search pattern (1 to 1,000)",
    )
    dataset_type: str = Field(
        "random",
        description="Dataset distribution: random, repeated, worst_case, best_case, multi_match, natural_text, or dna",
    )
    algorithms: List[str] = Field(
        default=["Naive", "KMP", "Rabin-Karp", "Boyer-Moore"],
        description="List of algorithms to benchmark",
    )


class BenchmarkAlgorithmResult(BaseModel):
    algorithm: str
    execution_time: float
    comparisons: int
    shifts: int
    matches: int

    model_config = ConfigDict(from_attributes=True)


class BenchmarkResponse(BaseModel):
    experiment_id: Optional[int] = None
    dataset_type: str
    text_size: int
    pattern_size: int
    results: List[BenchmarkAlgorithmResult]

    model_config = ConfigDict(from_attributes=True)
