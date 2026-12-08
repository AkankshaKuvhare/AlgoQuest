"""
Common utilities, timing decorators, and data structures for String Matching Algorithms.
"""
from typing import Any, Dict, List, Optional
import time


class AlgorithmStep:
    """
    Structured step for algorithm visualization and execution playback.
    """

    @staticmethod
    def create(
        step_index: int,
        text_index: int,
        pattern_index: int,
        action: str,
        comparison_result: Optional[bool] = None,
        description: str = "",
        metadata: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        return {
            "step_index": step_index,
            "text_index": text_index,
            "pattern_index": pattern_index,
            "action": action,
            "comparison_result": comparison_result,
            "description": description,
            "metadata": metadata or {},
        }


def format_execution_result(
    algorithm: str,
    matches: List[int],
    comparisons: int,
    shifts: int,
    start_time: float,
    steps: List[Dict[str, Any]],
    extra_data: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Formats the uniform algorithm execution response payload.
    execution_time is calculated in milliseconds.
    """
    elapsed_ms = round((time.perf_counter() - start_time) * 1000, 4)

    result: Dict[str, Any] = {
        "algorithm": algorithm,
        "matches": matches,
        "comparisons": comparisons,
        "shifts": shifts,
        "execution_time": elapsed_ms,
        "steps": steps,
    }

    if extra_data:
        result.update(extra_data)

    return result
