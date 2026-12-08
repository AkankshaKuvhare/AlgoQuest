"""
Common utilities, timing decorators, and data structures for String Matching Algorithms.
"""
from typing import Any, Dict, List, Optional
import time


COMPARISON_ACTIONS = frozenset({
    "compare_match",
    "compare_mismatch",
    "char_verify_match",
    "char_verify_mismatch",
})

LEGACY_COMMON_META_KEYS = frozenset({
    "shift",
    "from_shift",
    "to_shift",
    "match_index",
    "text_idx",
    "pattern_idx",
    "char_text",
    "char_pat",
    "char_t",
    "char_p",
})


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


def standardize_steps(
    steps: List[Dict[str, Any]],
    text: str = "",
    pattern: str = "",
    extra_data: Optional[Dict[str, Any]] = None,
) -> List[Dict[str, Any]]:
    """
    Enriches step payloads with the unified telemetry contract while preserving
    all legacy keys (step_index, text_index, pattern_index, comparison_result, metadata)
    for backward compatibility.
    """
    n = len(text)
    m = len(pattern)
    extra = extra_data or {}
    last_window_hash: Optional[int] = None

    standardized: List[Dict[str, Any]] = []
    for step in steps:
        action = step.get("action", "")
        text_index = int(step.get("text_index", 0))
        pattern_index = int(step.get("pattern_index", 0))
        comparison_result = step.get("comparison_result")
        description = step.get("description", "")
        meta = dict(step.get("metadata") or {})

        is_edge_case = action == "edge_case" or m == 0 or (n > 0 and m > n)
        is_comparison = action in COMPARISON_ACTIONS

        # Window alignment
        window_start: Optional[int] = None
        window_end: Optional[int] = None
        if not is_edge_case:
            if isinstance(meta.get("shift"), int):
                window_start = meta["shift"]
            elif isinstance(meta.get("to_shift"), int):
                window_start = meta["to_shift"]
            elif isinstance(meta.get("match_index"), int):
                window_start = meta["match_index"]
            elif action == "post_match_shift" and isinstance(meta.get("from_shift"), int):
                window_start = meta["from_shift"] + int(meta.get("shift_amount", 0))
            else:
                window_start = text_index - pattern_index

            if m > 0:
                window_end = window_start + m - 1

        # Shift transition range
        shift_from: Optional[int] = None
        shift_to: Optional[int] = None
        if action in ("shift_window", "rolling_hash_update"):
            if isinstance(meta.get("from_shift"), int):
                shift_from = meta["from_shift"]
            if isinstance(meta.get("to_shift"), int):
                shift_to = meta["to_shift"]
        elif action == "post_match_shift" and isinstance(meta.get("from_shift"), int):
            shift_from = meta["from_shift"]
            shift_to = meta["from_shift"] + int(meta.get("shift_amount", 0))
        elif action == "lps_shift":
            if isinstance(meta.get("from_j"), int) and isinstance(meta.get("to_j"), int):
                shift_from = text_index - meta["from_j"]
                shift_to = text_index - meta["to_j"]
        elif action == "advance_text":
            shift_from = text_index - 1
            shift_to = text_index
        elif action == "compare_mismatch" and isinstance(meta.get("calculated_shift"), int):
            base_shift = meta.get("shift", window_start)
            if isinstance(base_shift, int):
                shift_from = base_shift
                shift_to = base_shift + meta["calculated_shift"]

        # Match range
        match_start: Optional[int] = None
        match_end: Optional[int] = None
        if action == "match_found":
            match_start = int(meta.get("match_index", text_index))
            match_end = match_start + m - 1 if m > 0 else match_start

        # Compared characters
        text_char: Optional[str] = None
        pattern_char: Optional[str] = None
        if is_comparison:
            if 0 <= text_index < n:
                text_char = text[text_index]
            else:
                text_char = (
                    meta.get("char_text")
                    or meta.get("char_t")
                    or meta.get("char")
                    or meta.get("bad_char")
                )

            if 0 <= pattern_index < m:
                pattern_char = pattern[pattern_index]
            else:
                pattern_char = (
                    meta.get("char_pat")
                    or meta.get("char_p")
                    or meta.get("char")
                )

        # Algorithm-specific nested metadata
        algo_meta: Dict[str, Any] = {
            k: v for k, v in meta.items() if k not in LEGACY_COMMON_META_KEYS
        }

        if action == "init_hashes":
            if "initial_window_hash" in algo_meta and "window_hash" not in algo_meta:
                algo_meta["window_hash"] = algo_meta["initial_window_hash"]
            if "hash_base" in extra:
                algo_meta["hash_base"] = extra["hash_base"]
            if "hash_modulus" in extra:
                algo_meta["hash_modulus"] = extra["hash_modulus"]
            if m > 0:
                algo_meta["pattern_length"] = m
        elif action == "hash_check":
            algo_meta["hashes_match"] = bool(comparison_result)
            if isinstance(algo_meta.get("window_hash"), int):
                last_window_hash = algo_meta["window_hash"]
            if m > 0:
                algo_meta["pattern_length"] = m
        elif action == "char_verify_mismatch" and last_window_hash is not None:
            algo_meta.setdefault("window_hash", last_window_hash)
        elif action == "align_window" and m > 0:
            algo_meta["pattern_length"] = m
        elif action == "lps_shift" and isinstance(algo_meta.get("from_j"), int):
            algo_meta["lps_index"] = algo_meta["from_j"] - 1
        elif action == "compare_mismatch" and "j" not in algo_meta and pattern_index > 0:
            # KMP mismatch consults lps[j - 1] when j > 0
            if "bad_char" not in algo_meta:
                algo_meta["lps_index"] = pattern_index - 1

        standardized.append({
            # Legacy fields (backward compatibility)
            "step_index": step.get("step_index", len(standardized)),
            "text_index": text_index,
            "pattern_index": pattern_index,
            "comparison_result": comparison_result,
            "metadata": meta,
            # Unified telemetry contract fields
            "action": action,
            "description": description,
            "textIndex": text_index,
            "patternIndex": pattern_index,
            "windowStart": window_start,
            "windowEnd": window_end,
            "comparison": is_comparison,
            "matched": comparison_result,
            "shiftFrom": shift_from,
            "shiftTo": shift_to,
            "matchStart": match_start,
            "matchEnd": match_end,
            "textChar": text_char,
            "patternChar": pattern_char,
            "algorithmMetadata": algo_meta,
        })

    return standardized


def format_execution_result(
    algorithm: str,
    matches: List[int],
    comparisons: int,
    shifts: int,
    start_time: float,
    steps: List[Dict[str, Any]],
    extra_data: Optional[Dict[str, Any]] = None,
    text: str = "",
    pattern: str = "",
) -> Dict[str, Any]:
    """
    Formats the uniform algorithm execution response payload.
    execution_time is calculated in milliseconds.
    """
    elapsed_ms = round((time.perf_counter() - start_time) * 1000, 4)
    standardized_steps = standardize_steps(
        steps=steps,
        text=text,
        pattern=pattern,
        extra_data=extra_data,
    )

    result: Dict[str, Any] = {
        "algorithm": algorithm,
        "matches": matches,
        "comparisons": comparisons,
        "shifts": shifts,
        "execution_time": elapsed_ms,
        "steps": standardized_steps,
    }

    if extra_data:
        result.update(extra_data)

    return result
