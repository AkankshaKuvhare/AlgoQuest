"""
Naive String Matching Algorithm (Brute Force Approach)

DAA Concept:
The Naive algorithm slides the pattern P of length m along the text T of length n,
checking every possible shift i from 0 up to (n - m).
At each alignment shift i, characters are compared from left to right:
    T[i + j] == P[j] for j in [0, m - 1].
As soon as a mismatch occurs, the comparison for this shift stops, and the pattern
shifts forward by 1 position (i -> i + 1). If all m characters match, an occurrence
is recorded at index i.

Complexity Analysis:
- Time Complexity:
    - Worst Case: O((n - m + 1) * m) -> O(n * m)
      Occurs when almost all characters match before a mismatch or on repetitive texts
      (e.g., Text = "AAAAAAAAAB", Pattern = "AAB").
    - Best Case: O(n)
      Occurs when the very first character of the pattern mismatches at each shift.
    - Average Case: O(n) for random alphabets.
- Space Complexity:
    - Auxiliary Space: O(1)
"""
import time
from typing import Any, Dict, List
from app.services.algorithms.utils import AlgorithmStep, format_execution_result


def naive_search(text: str, pattern: str) -> Dict[str, Any]:
    """
    Executes the Naive String Matching algorithm and records every execution step.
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
            algorithm="Naive String Matching",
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
            text=text,
            pattern=pattern,
        )

    # Edge Case 2: Pattern longer than text
    if m > n:
        return format_execution_result(
            algorithm="Naive String Matching",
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
            text=text,
            pattern=pattern,
        )

    # Main sliding window loop: test all shifts from 0 to n - m
    for i in range(n - m + 1):
        shifts += 1
        is_match = True

        for j in range(m):
            text_idx = i + j
            pattern_idx = j
            comparisons += 1
            step_counter += 1

            char_text = text[text_idx]
            char_pat = pattern[pattern_idx]
            is_char_equal = (char_text == char_pat)

            if is_char_equal:
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=text_idx,
                        pattern_index=pattern_idx,
                        action="compare_match",
                        comparison_result=True,
                        description=f"Match at shift {i}: T[{text_idx}]('{char_text}') == P[{pattern_idx}]('{char_pat}')",
                        metadata={"shift": i, "char_text": char_text, "char_pat": char_pat},
                    )
                )
            else:
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=text_idx,
                        pattern_index=pattern_idx,
                        action="compare_mismatch",
                        comparison_result=False,
                        description=f"Mismatch at shift {i}: T[{text_idx}]('{char_text}') != P[{pattern_idx}]('{char_pat}')",
                        metadata={"shift": i, "char_text": char_text, "char_pat": char_pat},
                    )
                )
                is_match = False
                break

        if is_match:
            matches.append(i)
            step_counter += 1
            steps.append(
                AlgorithmStep.create(
                    step_index=step_counter,
                    text_index=i,
                    pattern_index=0,
                    action="match_found",
                    comparison_result=True,
                    description=f"Full pattern match found at start index {i}",
                    metadata={"match_index": i, "pattern_length": m},
                )
            )

        # Record shift step if not the last shift
        if i < n - m:
            step_counter += 1
            steps.append(
                AlgorithmStep.create(
                    step_index=step_counter,
                    text_index=i + 1,
                    pattern_index=0,
                    action="shift_window",
                    comparison_result=None,
                    description=f"Shift pattern from index {i} to {i + 1}",
                    metadata={"from_shift": i, "to_shift": i + 1},
                )
            )

    return format_execution_result(
        algorithm="Naive String Matching",
        matches=matches,
        comparisons=comparisons,
        shifts=shifts,
        start_time=start_time,
        steps=steps,
        text=text,
        pattern=pattern,
    )
