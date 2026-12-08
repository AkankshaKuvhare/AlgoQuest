"""
Knuth-Morris-Pratt (KMP) String Matching Algorithm

DAA Concept:
The KMP algorithm optimizes string matching by eliminating redundant character
comparisons. When a mismatch occurs after several matching characters, the pattern
contains enough information to determine where the next match could begin without
moving the text pointer backwards.

Precomputation: Longest Prefix Suffix (LPS) Array:
- lps[i] stores the length of the longest proper prefix of pattern[0..i] that is
  also a suffix of pattern[0..i].
- If a mismatch occurs at pattern index j against text index i:
  - If j != 0: we do not re-test text characters; pattern pointer j falls back to lps[j - 1].
  - If j == 0: no prefix can be reused, so text pointer i simply advances (i -> i + 1).

Complexity Analysis:
- Preprocessing Time (LPS construction): O(m)
- Matching Time: O(n)
- Overall Time Complexity: O(n + m) (strictly linear in all cases)
- Space Complexity: O(m) auxiliary space for the LPS array.
"""
import time
from typing import Any, Dict, List, Tuple
from app.services.algorithms.utils import AlgorithmStep, format_execution_result


def compute_lps_array(pattern: str) -> Tuple[List[int], List[Dict[str, Any]]]:
    """
    Computes the Longest Prefix Suffix (LPS) array for the given pattern,
    recording each step taken during preprocessing.
    """
    m = len(pattern)
    lps = [0] * m
    lps_steps: List[Dict[str, Any]] = []

    if m == 0:
        return lps, lps_steps

    # lps[0] is always 0 because a proper prefix cannot be the entire string of length 1
    length = 0  # Length of previous longest prefix suffix
    i = 1
    step_num = 1

    lps_steps.append({
        "step": step_num,
        "pattern_index": 0,
        "length": 0,
        "lps_value": 0,
        "action": "init",
        "description": "Base case: lps[0] is initialized to 0.",
    })

    while i < m:
        step_num += 1
        char_i = pattern[i]
        char_len = pattern[length]

        if char_i == char_len:
            length += 1
            lps[i] = length
            lps_steps.append({
                "step": step_num,
                "pattern_index": i,
                "comparing": (i, length - 1),
                "matched": True,
                "length": length,
                "lps_value": length,
                "action": "expand_prefix",
                "description": f"P[{i}]('{char_i}') == P[{length - 1}]('{char_len}'): length increased to {length}, lps[{i}] = {length}",
            })
            i += 1
        else:
            if length != 0:
                old_len = length
                length = lps[length - 1]
                lps_steps.append({
                    "step": step_num,
                    "pattern_index": i,
                    "comparing": (i, old_len),
                    "matched": False,
                    "length": length,
                    "lps_value": lps[i],
                    "action": "fallback_lps",
                    "description": f"Mismatch P[{i}]('{char_i}') != P[{old_len}]('{char_len}'): fallback length to lps[{old_len - 1}] = {length}",
                })
                # Note: i is NOT incremented here
            else:
                lps[i] = 0
                lps_steps.append({
                    "step": step_num,
                    "pattern_index": i,
                    "comparing": (i, 0),
                    "matched": False,
                    "length": 0,
                    "lps_value": 0,
                    "action": "set_zero",
                    "description": f"Mismatch at P[{i}]('{char_i}') with length=0: lps[{i}] = 0",
                })
                i += 1

    return lps, lps_steps


def kmp_search(text: str, pattern: str) -> Dict[str, Any]:
    """
    Executes the Knuth-Morris-Pratt string matching algorithm and returns
    full metrics, LPS preprocessing tables, and animation steps.
    """
    start_time = time.perf_counter()
    steps: List[Dict[str, Any]] = []
    matches: List[int] = []
    comparisons = 0
    shifts = 0
    step_counter = 0

    n = len(text)
    m = len(pattern)

    # Edge Case 1: Empty pattern
    if m == 0:
        return format_execution_result(
            algorithm="Knuth-Morris-Pratt (KMP)",
            matches=[],
            comparisons=0,
            shifts=0,
            start_time=start_time,
            steps=[
                AlgorithmStep.create(
                    step_index=0,
                    text_index=0,
                    pattern_index=0,
                    action="edge_case",
                    comparison_result=None,
                    description="Empty pattern provided; matching terminated.",
                )
            ],
            extra_data={"lps": [], "lps_steps": []},
            text=text,
            pattern=pattern,
        )

    # Preprocessing: Construct the LPS table
    lps, lps_steps = compute_lps_array(pattern)

    # Edge Case 2: Pattern longer than text
    if m > n:
        return format_execution_result(
            algorithm="Knuth-Morris-Pratt (KMP)",
            matches=[],
            comparisons=0,
            shifts=0,
            start_time=start_time,
            steps=[
                AlgorithmStep.create(
                    step_index=0,
                    text_index=0,
                    pattern_index=0,
                    action="edge_case",
                    comparison_result=None,
                    description=f"Pattern length ({m}) exceeds text length ({n}); 0 matches possible.",
                )
            ],
            extra_data={"lps": lps, "lps_steps": lps_steps},
            text=text,
            pattern=pattern,
        )

    # Matching phase
    i = 0  # Index in text
    j = 0  # Index in pattern

    while i < n:
        comparisons += 1
        step_counter += 1
        char_t = text[i]
        char_p = pattern[j]

        if char_t == char_p:
            steps.append(
                AlgorithmStep.create(
                    step_index=step_counter,
                    text_index=i,
                    pattern_index=j,
                    action="compare_match",
                    comparison_result=True,
                    description=f"Match: T[{i}]('{char_t}') == P[{j}]('{char_p}')",
                    metadata={"text_idx": i, "pattern_idx": j, "char": char_t},
                )
            )
            i += 1
            j += 1

            if j == m:
                # Full pattern match discovered
                match_start = i - m
                matches.append(match_start)
                step_counter += 1
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=match_start,
                        pattern_index=0,
                        action="match_found",
                        comparison_result=True,
                        description=f"Full match found starting at text index {match_start}",
                        metadata={"match_index": match_start, "lps_reset_to": lps[j - 1]},
                    )
                )
                shifts += 1
                j = lps[j - 1]

        else:
            steps.append(
                AlgorithmStep.create(
                    step_index=step_counter,
                    text_index=i,
                    pattern_index=j,
                    action="compare_mismatch",
                    comparison_result=False,
                    description=f"Mismatch: T[{i}]('{char_t}') != P[{j}]('{char_p}')",
                    metadata={"text_idx": i, "pattern_idx": j, "char_t": char_t, "char_p": char_p},
                )
            )
            shifts += 1

            if j != 0:
                old_j = j
                j = lps[j - 1]
                step_counter += 1
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=i,
                        pattern_index=j,
                        action="lps_shift",
                        comparison_result=None,
                        description=f"LPS jump: j shifted from {old_j} to lps[{old_j - 1}] = {j}. Text pointer remains at {i}.",
                        metadata={"from_j": old_j, "to_j": j},
                    )
                )
            else:
                step_counter += 1
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=i + 1,
                        pattern_index=0,
                        action="advance_text",
                        comparison_result=None,
                        description=f"Pattern pointer at 0 cannot fallback; advance text index to {i + 1}",
                        metadata={"advanced_to": i + 1},
                    )
                )
                i += 1

    return format_execution_result(
        algorithm="Knuth-Morris-Pratt (KMP)",
        matches=matches,
        comparisons=comparisons,
        shifts=shifts,
        start_time=start_time,
        steps=steps,
        extra_data={"lps": lps, "lps_steps": lps_steps},
        text=text,
        pattern=pattern,
    )
