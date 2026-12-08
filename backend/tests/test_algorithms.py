"""
Comprehensive Unit Tests for String Matching Algorithm Engine.
Tests all four algorithms:
1. Naive String Matching
2. Knuth-Morris-Pratt (KMP)
3. Rabin-Karp Algorithm
4. Boyer-Moore (Bad Character Heuristic)

Test Cases:
1. Normal search
2. Multiple matches
3. Empty pattern
4. Pattern longer than text
5. Repeated characters
6. Worst case scenario
7. Algorithm specific requirements (LPS, rolling hash, bad character table)
8. Endpoint integration & database persistence
"""
import unittest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database.base import Base
from app.models.user import User
from app.models.algorithm_run import AlgorithmRun
from app.schemas.algorithm_run import AlgorithmRunRequest
from app.api.algorithms import run_string_algorithm
from app.services.algorithms import (
    naive_search,
    kmp_search,
    rabin_karp_search,
    boyer_moore_search,
    run_algorithm,
    compute_lps_array,
    build_bad_char_table,
)


class TestStringMatchingAlgorithms(unittest.TestCase):
    def setUp(self):
        self.algorithms = ["Naive", "KMP", "Rabin-Karp", "Boyer-Moore"]

    # ==========================================
    # 1. Normal Search
    # ==========================================
    def test_normal_search(self):
        text = "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG"
        pattern = "BROWN FOX"

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], [10], f"Failed on {algo}")
            self.assertGreater(res["comparisons"], 0)
            self.assertGreater(res["shifts"], 0)
            self.assertGreater(len(res["steps"]), 0)
            self.assertIn("execution_time", res)

    def test_normal_search_classic_textbook(self):
        text = "ABABDABACDABABCABAB"
        pattern = "ABABCABAB"

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], [10], f"Failed on {algo}")

    # ==========================================
    # 2. Multiple Matches
    # ==========================================
    def test_multiple_matches(self):
        text = "AABAACAADAABAABA"
        pattern = "AABA"
        expected_indices = [0, 9, 12]

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], expected_indices, f"Failed on {algo}")

    def test_multiple_matches_overlapping(self):
        text = "banana"
        pattern = "an"
        expected_indices = [1, 3]

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], expected_indices, f"Failed on {algo}")

    # ==========================================
    # 3. Empty Pattern
    # ==========================================
    def test_empty_pattern(self):
        text = "ALGORITHM ARENA"
        pattern = ""

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], [], f"Failed on {algo}")
            self.assertEqual(res["comparisons"], 0, f"Failed on {algo}")
            self.assertEqual(res["shifts"], 0, f"Failed on {algo}")
            self.assertEqual(len(res["steps"]), 1, f"Failed on {algo}")
            self.assertEqual(res["steps"][0]["action"], "edge_case")

    # ==========================================
    # 4. Pattern Longer Than Text
    # ==========================================
    def test_pattern_longer_than_text(self):
        text = "SHORT"
        pattern = "VERY LONG PATTERN EXCEEDING TEXT"

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], [], f"Failed on {algo}")
            self.assertEqual(res["comparisons"], 0, f"Failed on {algo}")
            self.assertEqual(res["shifts"], 0, f"Failed on {algo}")
            self.assertEqual(len(res["steps"]), 1, f"Failed on {algo}")
            self.assertEqual(res["steps"][0]["action"], "edge_case")

    # ==========================================
    # 5. Repeated Characters
    # ==========================================
    def test_repeated_characters(self):
        text = "AAAAAA"
        pattern = "AAA"
        expected_indices = [0, 1, 2, 3]

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], expected_indices, f"Failed on {algo}")

    # ==========================================
    # 6. Worst Case Scenario
    # ==========================================
    def test_worst_case_scenario(self):
        # Classic worst-case pattern for naive: lots of partial matches ending in mismatch
        text = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB"
        pattern = "AAAAB"

        for algo in self.algorithms:
            res = run_algorithm(algo, text, pattern)
            self.assertEqual(res["matches"], [31], f"Failed on {algo}")

    # ==========================================
    # 7. Additional Algorithm Specific Tests
    # ==========================================
    def test_kmp_lps_array_construction(self):
        pattern = "ABABCABAB"
        lps, lps_steps = compute_lps_array(pattern)
        # Proper LPS for "ABABCABAB":
        # A: 0
        # AB: 0
        # ABA: 1
        # ABAB: 2
        # ABABC: 0
        # ABABCA: 1
        # ABABCAB: 2
        # ABABCABA: 3
        # ABABCABAB: 4
        expected_lps = [0, 0, 1, 2, 0, 1, 2, 3, 4]
        self.assertEqual(lps, expected_lps)
        self.assertGreater(len(lps_steps), 0)

        # Verify returned by kmp_search
        res = kmp_search("ABABDABACDABABCABAB", pattern)
        self.assertEqual(res["lps"], expected_lps)
        self.assertIn("lps_steps", res)
        self.assertGreater(len(res["lps_steps"]), 0)

    def test_rabin_karp_hashes_and_tracking(self):
        text = "EXAMPLEREPEATEXAMPLE"
        pattern = "EXAMPLE"
        res = rabin_karp_search(text, pattern)

        self.assertEqual(res["matches"], [0, 13])
        self.assertIn("pattern_hash", res)
        self.assertIn("collisions", res)
        self.assertIn("hash_base", res)
        self.assertIn("hash_modulus", res)
        self.assertIsInstance(res["collisions"], int)

        # Verify steps include rolling_hash_update and hash_check
        actions = [s["action"] for s in res["steps"]]
        self.assertIn("hash_check", actions)
        self.assertIn("rolling_hash_update", actions)
        self.assertIn("match_found", actions)

    def test_boyer_moore_bad_char_table(self):
        pattern = "NEEDLE"
        table = build_bad_char_table(pattern)
        # N: 0, E: 5 (last occurrence), D: 3, L: 4
        self.assertEqual(table["N"], 0)
        self.assertEqual(table["E"], 5)
        self.assertEqual(table["D"], 3)
        self.assertEqual(table["L"], 4)

        res = boyer_moore_search("FINDINAHAYSTACKNEEDLEIN", pattern)
        self.assertEqual(res["matches"], [15])
        self.assertEqual(res["bad_char_table"], table)

        # Check right-to-left comparison steps
        actions = [s["action"] for s in res["steps"]]
        self.assertIn("align_window", actions)
        self.assertIn("compare_match", actions)
        self.assertIn("match_found", actions)

    def test_unsupported_algorithm_raises_error(self):
        with self.assertRaises(ValueError):
            run_algorithm("UnknownAlgorithm", "hello", "ll")


class TestAlgorithmAPIAndDatabase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = create_engine("sqlite:///:memory:", echo=False)
        cls.TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=cls.engine)
        Base.metadata.create_all(bind=cls.engine)

    def setUp(self):
        self.db = self.TestingSessionLocal()
        # Seed test user
        self.user = User(
            username="arena_tester",
            email="tester@arena.org",
            password_hash="hashedpass",
            level=2,
            total_score=150,
        )
        self.db.add(self.user)
        self.db.commit()
        self.db.refresh(self.user)

    def tearDown(self):
        self.db.query(AlgorithmRun).delete()
        self.db.query(User).delete()
        self.db.commit()
        self.db.close()

    def test_api_run_unauthenticated(self):
        payload = AlgorithmRunRequest(
            text="BANANA IN THE ARENA",
            pattern="ARENA",
            algorithm="KMP",
        )
        result = run_string_algorithm(payload=payload, db=self.db, current_user=None)
        self.assertEqual(result.matches, [14])
        self.assertEqual(result.algorithm, "Knuth-Morris-Pratt (KMP)")
        self.assertIsNone(result.saved_run_id)

        # Verify nothing written to DB
        runs_count = self.db.query(AlgorithmRun).count()
        self.assertEqual(runs_count, 0)

    def test_api_run_authenticated_saves_to_database(self):
        payload = AlgorithmRunRequest(
            text="HELLO WORLD QUEST",
            pattern="QUEST",
            algorithm="Boyer-Moore",
        )
        result = run_string_algorithm(payload=payload, db=self.db, current_user=self.user)
        self.assertEqual(result.matches, [12])
        self.assertIsNotNone(result.saved_run_id)

        # Verify saved in algorithm_runs table
        saved_run = self.db.query(AlgorithmRun).filter(AlgorithmRun.id == result.saved_run_id).first()
        self.assertIsNotNone(saved_run)
        self.assertEqual(saved_run.user_id, self.user.id)
        self.assertEqual(saved_run.algorithm_name, "Boyer-Moore (Bad Character)")
        self.assertEqual(saved_run.matches, 1)
        self.assertGreater(saved_run.comparisons, 0)
        self.assertGreater(saved_run.shifts, 0)


if __name__ == "__main__":
    unittest.main()
