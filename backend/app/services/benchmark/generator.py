"""
Dataset Generator for String Matching Benchmark Laboratory.
Supports 4 representative test distributions:
1. Random alphanumeric text
2. Worst-case repetitive text
3. Natural text simulation
4. DNA nucleotide sequence
"""
import random
import string
from typing import Tuple

# Natural English words corpus for natural text simulation
SAMPLE_WORDS = [
    "algorithm", "data", "structure", "search", "pattern", "matching", "binary",
    "tree", "graph", "sorting", "complexity", "computational", "asymptotic",
    "performance", "benchmark", "analysis", "memory", "processor", "execution",
    "linear", "quadratic", "exponential", "logarithmic", "optimization",
    "iteration", "recursion", "dynamic", "programming", "pointer", "index",
    "array", "string", "character", "heuristic", "hash", "modulus", "table",
    "automaton", "prefix", "suffix", "substring", "comparison", "transition",
    "worst", "case", "average", "best", "arena", "quest", "challenger", "master",
]


def generate_random_dataset(text_size: int, pattern_size: int) -> Tuple[str, str]:
    """
    Generates a uniform random alphanumeric text and extracts a pattern.
    """
    charset = string.ascii_letters + string.digits
    text = "".join(random.choices(charset, k=text_size))

    # Extract or inject pattern to ensure realistic search
    if pattern_size >= text_size:
        return text, text[:pattern_size]

    start_idx = random.randint(0, text_size - pattern_size)
    pattern = text[start_idx : start_idx + pattern_size]
    return text, pattern


def generate_worst_case_dataset(text_size: int, pattern_size: int) -> Tuple[str, str]:
    """
    Generates worst-case repetitive input:
    Text = 'A' * (n - 1) + 'B'
    Pattern = 'A' * (m - 1) + 'B'
    Forces O(n * m) worst-case comparisons in naive sliding window.
    """
    pattern_size = min(pattern_size, text_size)
    text = ("A" * (text_size - 1)) + "B"
    pattern = ("A" * (pattern_size - 1)) + "B"
    return text, pattern


def generate_natural_text_dataset(text_size: int, pattern_size: int) -> Tuple[str, str]:
    """
    Generates simulated natural language prose using word sampling.
    """
    words: list[str] = []
    current_length = 0

    while current_length < text_size:
        w = random.choice(SAMPLE_WORDS)
        words.append(w)
        current_length += len(w) + 1  # word plus space

    raw_text = " ".join(words)
    text = raw_text[:text_size]

    # Ensure pattern is a meaningful snippet from the text
    pattern_size = min(pattern_size, len(text))
    start_idx = random.randint(0, len(text) - pattern_size)
    pattern = text[start_idx : start_idx + pattern_size]
    return text, pattern


def generate_dna_dataset(text_size: int, pattern_size: int) -> Tuple[str, str]:
    """
    Generates a DNA sequence with nucleotide alphabet: A, C, G, T.
    Small alphabet (|Sigma| = 4) tests hash collision and prefix frequency.
    """
    nucleotides = ["A", "C", "G", "T"]
    text = "".join(random.choices(nucleotides, k=text_size))

    pattern_size = min(pattern_size, text_size)
    start_idx = random.randint(0, text_size - pattern_size)
    pattern = text[start_idx : start_idx + pattern_size]
    return text, pattern


def generate_repeated_dataset(text_size: int, pattern_size: int) -> Tuple[str, str]:
    """
    Generates a uniform repeated-character input:
    Text = 'A' * n, Pattern = 'A' * m.
    Produces maximal overlapping matches and maximal Rabin-Karp hash collisions.
    """
    pattern_size = min(pattern_size, text_size)
    text = "A" * text_size
    pattern = "A" * pattern_size
    return text, pattern


def generate_best_case_dataset(text_size: int, pattern_size: int) -> Tuple[str, str]:
    """
    Generates a disjoint-alphabet best-case input:
    Text = 'A' * n, Pattern = 'Z' * m.
    Allows immediate mismatch on first check for Naive/KMP and full m-step jumps for Boyer-Moore.
    """
    pattern_size = min(pattern_size, text_size)
    text = "A" * text_size
    pattern = "Z" * pattern_size
    return text, pattern


def generate_multi_match_dataset(text_size: int, pattern_size: int) -> Tuple[str, str]:
    """
    Generates text containing frequent periodic occurrences of the search pattern.
    """
    pattern_size = min(pattern_size, text_size)
    unit = "ABAC"
    pattern = ((unit * ((pattern_size // len(unit)) + 1)))[:pattern_size]
    spacer = "XYZ"
    block = pattern + spacer
    repeats = (text_size // len(block)) + 1
    text = (block * repeats)[:text_size]
    return text, pattern


def generate_benchmark_dataset(
    dataset_type: str, text_size: int, pattern_size: int
) -> Tuple[str, str]:
    """
    Dispatcher for benchmark dataset generation.
    """
    dtype = dataset_type.lower().strip().replace("-", "_").replace(" ", "_")

    if dtype == "worst_case":
        return generate_worst_case_dataset(text_size, pattern_size)
    elif dtype == "repeated" or dtype == "repeated_characters":
        return generate_repeated_dataset(text_size, pattern_size)
    elif dtype == "best_case":
        return generate_best_case_dataset(text_size, pattern_size)
    elif dtype == "multi_match":
        return generate_multi_match_dataset(text_size, pattern_size)
    elif dtype == "natural_text" or dtype == "natural":
        return generate_natural_text_dataset(text_size, pattern_size)
    elif dtype == "dna":
        return generate_dna_dataset(text_size, pattern_size)
    else:
        # Default: random
        return generate_random_dataset(text_size, pattern_size)
