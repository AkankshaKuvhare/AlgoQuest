"""
Benchmark Runner.
Executes selected string matching algorithms across synthetic and simulated datasets,
collecting execution time, comparisons, shifts, and match counts.
"""
from typing import Any, Dict, List
from app.services.algorithms import run_algorithm, normalize_algorithm_name


def execute_benchmark_run(
    text: str, pattern: str, algorithms: List[str]
) -> List[Dict[str, Any]]:
    """
    Executes the specified algorithms on text and pattern.
    Collects execution metrics: execution_time, comparisons, shifts, matches.
    """
    results: List[Dict[str, Any]] = []

    # De-duplicate while preserving order
    seen = set()
    normalized_algos: List[str] = []
    for algo in algorithms:
        norm = normalize_algorithm_name(algo)
        if norm not in seen:
            seen.add(norm)
            normalized_algos.append(algo)

    for algo_name in normalized_algos:
        try:
            raw_result = run_algorithm(algo_name, text, pattern)

            results.append({
                "algorithm": raw_result["algorithm"],
                "execution_time": raw_result["execution_time"],
                "comparisons": raw_result["comparisons"],
                "shifts": raw_result["shifts"],
                "matches": len(raw_result["matches"]),
            })
        except ValueError:
            # Skip unrecognized algorithms
            continue

    return results
