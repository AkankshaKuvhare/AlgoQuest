"""
Boyer-Moore String Matching Algorithm (Bad Character Heuristic)

DAA Concept:
The Boyer-Moore algorithm is renowned for its sub-linear performance in practice.
It matches characters from RIGHT TO LEFT within the current pattern window,
starting from pattern index (m - 1) down to 0.

Bad Character Rule:
When a mismatch occurs at text character T[s + j] with pattern character P[j]:
- Let c = T[s + j] be the "bad character".
- If c occurs in the pattern to the left of j, we shift the pattern so that the
  rightmost occurrence of c aligns with T[s + j].
- If c does not occur in the pattern at all, we shift the entire pattern past T[s + j].
- Calculated Shift Formula:
      shift = max(1, j - bad_char_table[c])
  where bad_char_table[c] is the last index of c in pattern (or -1 if absent).

Complexity Analysis:
- Preprocessing Time (Bad Character Table): O(m + |Sigma|)
- Matching Time:
    - Best Case: O(n / m)
      Occurs when the bad character at the end of the pattern does not occur anywhere
      in the pattern, allowing shifts of full length m each time.
    - Average Case: O(n / m) on random text with large alphabets.
    - Worst Case: O(n * m) using only the Bad Character rule on repetitive strings
      (e.g., Text = "AAAAAAA", Pattern = "AAA").
- Space Complexity: O(|Sigma|) auxiliary space for the bad character table.
"""
import time
from typing import Any, Dict, List
from app.services.algorithms.utils import AlgorithmStep, format_execution_result


def build_bad_char_table(pattern: str) -> Dict[str, int]:
    """
    Builds the Bad Character heuristic table.
    Maps each unique character in the pattern to its rightmost index.
    """
    bad_char_table: Dict[str, int] = {}
    for i, char in enumerate(pattern):
        bad_char_table[char] = i
    return bad_char_table


def boyer_moore_search(text: str, pattern: str) -> Dict[str, Any]:
    """
    Executes the Boyer-Moore string matching algorithm using the Bad Character Rule,
    recording right-to-left comparisons and shift calculations.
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
            algorithm="Boyer-Moore (Bad Character)",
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
            extra_data={"bad_char_table": {}},
            text=text,
            pattern=pattern,
        )

    # Precomputation: Bad Character Table
    bad_char_table = build_bad_char_table(pattern)

    # Edge Case 2: Pattern longer than text
    if m > n:
        return format_execution_result(
            algorithm="Boyer-Moore (Bad Character)",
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
            extra_data={"bad_char_table": bad_char_table},
            text=text,
            pattern=pattern,
        )

    # Search phase using right-to-left scanning
    s = 0  # s is the shift of the pattern with respect to the text

    while s <= (n - m):
        j = m - 1  # Start comparisons from the rightmost character of pattern
        shifts += 1

        step_counter += 1
        steps.append(
            AlgorithmStep.create(
                step_index=step_counter,
                text_index=s,
                pattern_index=j,
                action="align_window",
                comparison_result=None,
                description=f"Align pattern window at text shift s = {s} (covering text [{s}..{s + m - 1}])",
                metadata={"shift": s, "window_text": text[s : s + m]},
            )
        )

        # Right-to-left character comparison loop
        while j >= 0:
            comparisons += 1
            step_counter += 1
            text_idx = s + j
            char_t = text[text_idx]
            char_p = pattern[j]
            is_char_equal = (char_t == char_p)

            if is_char_equal:
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=text_idx,
                        pattern_index=j,
                        action="compare_match",
                        comparison_result=True,
                        description=f"R-to-L match at j={j}: T[{text_idx}]('{char_t}') == P[{j}]('{char_p}')",
                        metadata={"shift": s, "j": j, "text_idx": text_idx},
                    )
                )
                j -= 1
            else:
                # Mismatch occurred: bad character is char_t
                last_occurrence = bad_char_table.get(char_t, -1)
                calculated_shift = max(1, j - last_occurrence)

                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=text_idx,
                        pattern_index=j,
                        action="compare_mismatch",
                        comparison_result=False,
                        description=f"R-to-L mismatch at j={j}: T[{text_idx}]('{char_t}') != P[{j}]('{char_p}'). Bad character '{char_t}' last seen at index {last_occurrence}. Calculated jump = max(1, {j} - ({last_occurrence})) = {calculated_shift}.",
                        metadata={
                            "shift": s,
                            "j": j,
                            "bad_char": char_t,
                            "last_occurrence": last_occurrence,
                            "calculated_shift": calculated_shift,
                        },
                    )
                )

                s += calculated_shift
                break

        # If j < 0, all characters from right to left matched!
        if j < 0:
            matches.append(s)
            step_counter += 1
            steps.append(
                AlgorithmStep.create(
                    step_index=step_counter,
                    text_index=s,
                    pattern_index=0,
                    action="match_found",
                    comparison_result=True,
                    description=f"Full match found at shift s = {s}",
                    metadata={"match_index": s},
                )
            )

            # Shift pattern to find subsequent occurrences
            # Use bad character heuristic for the character immediately following the pattern
            if s + m < n:
                next_char = text[s + m]
                next_char_last = bad_char_table.get(next_char, -1)
                next_shift = m - next_char_last
            else:
                next_shift = 1

            step_counter += 1
            steps.append(
                AlgorithmStep.create(
                    step_index=step_counter,
                    text_index=s + next_shift,
                    pattern_index=0,
                    action="post_match_shift",
                    comparison_result=None,
                    description=f"Advance pattern past match by {next_shift} positions to {s + next_shift}",
                    metadata={"from_shift": s, "shift_amount": next_shift},
                )
            )
            s += next_shift

    return format_execution_result(
        algorithm="Boyer-Moore (Bad Character)",
        matches=matches,
        comparisons=comparisons,
        shifts=shifts,
        start_time=start_time,
        steps=steps,
        extra_data={"bad_char_table": bad_char_table},
        text=text,
        pattern=pattern,
    )
