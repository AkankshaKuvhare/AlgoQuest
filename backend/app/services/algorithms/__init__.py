"""
String Matching Algorithm Engine for Pattern Quest: The Algorithm Arena.
"""
from typing import Any, Dict
from app.services.algorithms.naive import naive_search
from app.services.algorithms.kmp import kmp_search, compute_lps_array
from app.services.algorithms.rabin_karp import rabin_karp_search
from app.services.algorithms.boyer_moore import boyer_moore_search, build_bad_char_table

# Mapping of supported aliases to execution engines
ALGORITHM_REGISTRY = {
    "naive": naive_search,
    "naive_string_matching": naive_search,
    "kmp": kmp_search,
    "knuth_morris_pratt": kmp_search,
    "rabin_karp": rabin_karp_search,
    "boyer_moore": boyer_moore_search,
}


def normalize_algorithm_name(name: str) -> str:
    """
    Normalizes user-supplied algorithm strings (case-insensitive, trims hyphens/spaces).
    """
    return name.strip().lower().replace("-", "_").replace(" ", "_")


def run_algorithm(algorithm_name: str, text: str, pattern: str) -> Dict[str, Any]:
    """
    Dispatches and runs the specified string matching algorithm.
    Raises ValueError if algorithm name is unsupported.
    """
    normalized = normalize_algorithm_name(algorithm_name)
    runner = ALGORITHM_REGISTRY.get(normalized)

    if not runner:
        valid_options = ["Naive", "KMP", "Rabin-Karp", "Boyer-Moore"]
        raise ValueError(
            f"Unsupported algorithm '{algorithm_name}'. Supported algorithms: {', '.join(valid_options)}"
        )

    return runner(text, pattern)


__all__ = [
    "naive_search",
    "kmp_search",
    "compute_lps_array",
    "rabin_karp_search",
    "boyer_moore_search",
    "build_bad_char_table",
    "run_algorithm",
    "normalize_algorithm_name",
    "ALGORITHM_REGISTRY",
]
