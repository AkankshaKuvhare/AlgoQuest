from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class AlgorithmRunRequest(BaseModel):
    text: str = Field(..., description="Target text to search within")
    pattern: str = Field(..., description="Pattern string to search for")
    algorithm: str = Field(..., description="Algorithm name: Naive, KMP, Rabin-Karp, or Boyer-Moore")


class AlgorithmExecutionResult(BaseModel):
    algorithm: str
    matches: List[int]
    comparisons: int
    shifts: int
    execution_time: float
    steps: List[Dict[str, Any]]
    lps: Optional[List[int]] = None
    lps_steps: Optional[List[Dict[str, Any]]] = None
    collisions: Optional[int] = None
    pattern_hash: Optional[int] = None
    hash_base: Optional[int] = None
    hash_modulus: Optional[int] = None
    bad_char_table: Optional[Dict[str, int]] = None
    saved_run_id: Optional[int] = None

    model_config = ConfigDict(extra="allow")


class AlgorithmRunBase(BaseModel):
    algorithm_name: str
    execution_time: float
    comparisons: int
    shifts: int
    matches: int


class AlgorithmRunCreate(AlgorithmRunBase):
    pass


class AlgorithmRunResponse(AlgorithmRunBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
