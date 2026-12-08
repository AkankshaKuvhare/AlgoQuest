"""
Rabin-Karp String Matching Algorithm (Rolling Hash Approach)

DAA Concept:
Rabin-Karp treats the pattern and substrings of the text as numbers in base d
(where d is typically the alphabet size, e.g., 256 for ASCII).
Instead of checking every character at every shift, it compares the hash value
of the pattern with the hash value of the current text window of length m.

Key Properties:
1. Hash Matching:
   If hash(Text[i..i+m-1]) == hash(Pattern), a candidate match is detected.
   A character-by-character check is then executed to eliminate "Spurious Hits"
   (hash collisions caused by the modulo operation).
2. Spurious Hit (Collision):
   Occurs when hash(Text[i..i+m-1]) == hash(Pattern), but the actual strings differ.
3. O(1) Rolling Hash Computation:
   When shifting from window i to i+1, the new hash is computed in O(1) time
   by subtracting the high-order term of the exiting character T[i] and adding
   the new trailing character T[i+m]:
       t_{i+1} = (d * (t_i - T[i] * d^(m-1)) + T[i+m]) mod q

Complexity Analysis:
- Preprocessing Time: O(m) to compute initial hashes.
- Matching Time:
    - Average & Best Case: O(n + m) when few or no hash collisions occur.
    - Worst Case: O(n * m) if the hash function produces collisions at every shift
      (e.g., Text = "AAAAAAA", Pattern = "AAA" with a trivial hash modulus).
- Space Complexity: O(1) auxiliary space.
"""
import time
from typing import Any, Dict, List
from app.services.algorithms.utils import AlgorithmStep, format_execution_result

# Default radix base and prime modulus
BASE = 256
PRIME_MODULUS = 101


def rabin_karp_search(
    text: str,
    pattern: str,
    base: int = BASE,
    modulus: int = PRIME_MODULUS,
) -> Dict[str, Any]:
    """
    Executes the Rabin-Karp algorithm with detailed tracking of rolling hash
    computations, hash updates, character verifications, and collisions.
    """
    start_time = time.perf_counter()
    steps: List[Dict[str, Any]] = []
    matches: List[int] = []
    comparisons = 0
    shifts = 0
    collisions = 0
    step_counter = 0

    n = len(text)
    m = len(pattern)

    # Edge Case 1: Empty pattern
    if m == 0:
        return format_execution_result(
            algorithm="Rabin-Karp Algorithm",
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
            extra_data={
                "collisions": 0,
                "pattern_hash": 0,
                "hash_base": base,
                "hash_modulus": modulus,
            },
            text=text,
            pattern=pattern,
        )

    # Edge Case 2: Pattern longer than text
    if m > n:
        return format_execution_result(
            algorithm="Rabin-Karp Algorithm",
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
            extra_data={
                "collisions": 0,
                "pattern_hash": 0,
                "hash_base": base,
                "hash_modulus": modulus,
            },
            text=text,
            pattern=pattern,
        )

    # Precomputation: Calculate h_multiplier = (base^(m-1)) % modulus
    # This represents the weight of the highest-order digit in an m-digit base-d number
    h_multiplier = 1
    for _ in range(m - 1):
        h_multiplier = (h_multiplier * base) % modulus

    # Compute initial hash values for pattern and the first text window
    pattern_hash = 0
    window_hash = 0
    for i in range(m):
        pattern_hash = (base * pattern_hash + ord(pattern[i])) % modulus
        window_hash = (base * window_hash + ord(text[i])) % modulus

    step_counter += 1
    steps.append(
        AlgorithmStep.create(
            step_index=step_counter,
            text_index=0,
            pattern_index=0,
            action="init_hashes",
            comparison_result=None,
            description=f"Initialized hashes: Pattern Hash = {pattern_hash}, Window 0 Hash = {window_hash} (Modulus: {modulus})",
            metadata={
                "pattern_hash": pattern_hash,
                "initial_window_hash": window_hash,
                "h_multiplier": h_multiplier,
            },
        )
    )

    # Slide the window across text
    for i in range(n - m + 1):
        shifts += 1
        window_str = text[i : i + m]

        # Step: Compare hash values
        hash_matched = (window_hash == pattern_hash)
        step_counter += 1
        steps.append(
            AlgorithmStep.create(
                step_index=step_counter,
                text_index=i,
                pattern_index=0,
                action="hash_check",
                comparison_result=hash_matched,
                description=f"Shift {i}: Compare Window Hash ({window_hash}) with Pattern Hash ({pattern_hash}) -> {'EQUAL' if hash_matched else 'DIFFERENT'}",
                metadata={
                    "shift": i,
                    "window_hash": window_hash,
                    "pattern_hash": pattern_hash,
                    "window_str": window_str,
                },
            )
        )

        if hash_matched:
            # Hashes match: proceed with character-by-character verification
            match_found = True
            for j in range(m):
                comparisons += 1
                step_counter += 1
                char_t = text[i + j]
                char_p = pattern[j]
                is_char_equal = (char_t == char_p)

                if is_char_equal:
                    steps.append(
                        AlgorithmStep.create(
                            step_index=step_counter,
                            text_index=i + j,
                            pattern_index=j,
                            action="char_verify_match",
                            comparison_result=True,
                            description=f"Verification at {i + j}: T[{i + j}]('{char_t}') == P[{j}]('{char_p}')",
                            metadata={"shift": i, "char_idx": j},
                        )
                    )
                else:
                    steps.append(
                        AlgorithmStep.create(
                            step_index=step_counter,
                            text_index=i + j,
                            pattern_index=j,
                            action="char_verify_mismatch",
                            comparison_result=False,
                            description=f"Verification mismatch at {i + j}: T[{i + j}]('{char_t}') != P[{j}]('{char_p}')",
                            metadata={"shift": i, "char_idx": j},
                        )
                    )
                    match_found = False
                    break

            if match_found:
                matches.append(i)
                step_counter += 1
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=i,
                        pattern_index=0,
                        action="match_found",
                        comparison_result=True,
                        description=f"Full match confirmed at index {i}",
                        metadata={"match_index": i},
                    )
                )
            else:
                # Hash matched but characters differed -> SPURIOUS HIT (Collision)
                collisions += 1
                step_counter += 1
                steps.append(
                    AlgorithmStep.create(
                        step_index=step_counter,
                        text_index=i,
                        pattern_index=0,
                        action="collision_detected",
                        comparison_result=False,
                        description=f"Collision (Spurious Hit) at shift {i}: Hashes equal ({window_hash}), but characters mismatch.",
                        metadata={"shift": i, "collision_count": collisions},
                    )
                )

        # Compute rolling hash for next window (if not the last window)
        if i < n - m:
            old_hash = window_hash
            char_leaving = text[i]
            char_entering = text[i + m]

            # Rolling hash formula:
            # new_hash = (base * (old_hash - ord(leaving) * h_multiplier) + ord(entering)) % modulus
            window_hash = (
                base * (old_hash - ord(char_leaving) * h_multiplier) + ord(char_entering)
            ) % modulus

            # Handle negative modulus result in Python
            if window_hash < 0:
                window_hash += modulus

            step_counter += 1
            steps.append(
                AlgorithmStep.create(
                    step_index=step_counter,
                    text_index=i + 1,
                    pattern_index=0,
                    action="rolling_hash_update",
                    comparison_result=None,
                    description=f"Rolling hash update: Remove T[{i}]('{char_leaving}'), Add T[{i + m}]('{char_entering}'). Hash: {old_hash} -> {window_hash}",
                    metadata={
                        "from_shift": i,
                        "to_shift": i + 1,
                        "char_leaving": char_leaving,
                        "char_entering": char_entering,
                        "old_hash": old_hash,
                        "new_hash": window_hash,
                    },
                )
            )

    return format_execution_result(
        algorithm="Rabin-Karp Algorithm",
        matches=matches,
        comparisons=comparisons,
        shifts=shifts,
        start_time=start_time,
        steps=steps,
        extra_data={
            "collisions": collisions,
            "pattern_hash": pattern_hash,
            "hash_base": base,
            "hash_modulus": modulus,
        },
        text=text,
        pattern=pattern,
    )
