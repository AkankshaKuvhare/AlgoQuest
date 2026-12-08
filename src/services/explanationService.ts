import { AlgorithmStep, ExplanationLevel, StepExplanation } from '../types';
import { normalizeTelemetryStep } from '../utils/telemetry';

interface ExplanationTemplate {
  title: string;
  beginner: {
    explanation: string;
    concept: string;
    benefit: string;
    complexityInsight: string;
  };
  intermediate: {
    explanation: string;
    concept: string;
    benefit: string;
    complexityInsight: string;
  };
  expert: {
    explanation: string;
    concept: string;
    benefit: string;
    complexityInsight: string;
  };
}

/**
 * Normalizes algorithm name strings (e.g. 'Knuth-Morris-Pratt', 'KMP', 'boyer_moore')
 */
const normalizeAlgo = (name: string): string => {
  const lower = (name || '').toLowerCase();
  if (lower.includes('kmp') || lower.includes('knuth')) return 'kmp';
  if (lower.includes('rabin') || lower.includes('karp')) return 'rabin_karp';
  if (lower.includes('boyer') || lower.includes('moore')) return 'boyer_moore';
  return 'naive';
};

/**
 * Predefined educational explanation templates for all algorithms and action types.
 */
export const explanationTemplates: Record<
  string,
  Record<string, (step: AlgorithmStep, algoMeta: Record<string, any>) => ExplanationTemplate>
> = {
  naive: {
    compare_match: (step) => ({
      title: 'Character Match Confirmed',
      beginner: {
        explanation: `The letter '${step.textChar ?? '?'}' in the text matches '${step.patternChar ?? '?'}' in the pattern. The algorithm advances to inspect the next pair of letters.`,
        concept: 'Sequential Character Verification',
        benefit: 'Confirms that the current window has matching characters so far without needing to abort early.',
        complexityInsight: 'Cost is O(1) comparison. The algorithm must verify all M characters before confirming a complete match.',
      },
      intermediate: {
        explanation: `Text character T[${step.textIndex}] equals Pattern character P[${step.patternIndex}]. Both text and pattern pointers increment forward to continue verifying the active candidate window.`,
        concept: 'Left-to-Right Linear Scanning',
        benefit: 'Keeps testing the hypothesis that pattern P begins at the current shift index in text T.',
        complexityInsight: 'Each successive character match adds 1 to the comparison count. If the pattern partially matches often, comparison count escalates toward O(N * M).',
      },
      expert: {
        explanation: `Invariant verified: P[0..${step.patternIndex}] == T[${step.textIndex - step.patternIndex}..${step.textIndex}]. The algorithm extends the prefix match to length ${step.patternIndex + 1}.`,
        concept: 'Pointwise Window Equality Invariant',
        benefit: 'Verifies prefix congruence. However, Naive lacks state memory and will re-examine these characters if a later mismatch occurs.',
        complexityInsight: 'Worst-case comparisons per window is M. If the text is a^N and pattern is a^(M-1)b, naive performs (N - M + 1) * M character comparisons.',
      },
    }),

    compare_mismatch: (step) => ({
      title: 'Character Mismatch Detected',
      beginner: {
        explanation: `Mismatch! The letter '${step.textChar ?? '?'}' does not match '${step.patternChar ?? '?'}' at pattern position ${step.patternIndex}. The candidate window is discarded.`,
        concept: 'Mismatch Invalidation',
        benefit: 'Immediately stops comparing the rest of the pattern for this shift, avoiding useless character comparisons.',
        complexityInsight: 'Pruning remaining comparisons in this window saves up to M - 1 operations.',
      },
      intermediate: {
        explanation: `Mismatch at T[${step.textIndex}] != P[${step.patternIndex}]. The Naive algorithm must abandon this shift. Because it retains no memory of previous matches, it will shift by just 1 position and rewind back.`,
        concept: 'Exhaustive Window Elimination',
        benefit: 'Guarantees correctness by testing every single alignment, leaving zero chance of false negatives.',
        complexityInsight: 'Naive resets the pattern pointer back to 0 and text pointer to (start + 1), causing redundant character scans.',
      },
      expert: {
        explanation: `Counterexample found: T[${step.textIndex}] != P[${step.patternIndex}]. The current shift s is proven invalid. Naive cannot deduce the viability of shift s+1 without re-evaluating overlapped characters from scratch.`,
        concept: 'Stateless Brute-Force Rejection',
        benefit: 'Simplicity of implementation and O(1) auxiliary space requirement.',
        complexityInsight: 'Causes backtrack of text pointer to s + 1. Total worst-case time is Theta((N - M + 1) * M), whereas linear algorithms prevent text pointer rollback.',
      },
    }),

    match_found: (step) => ({
      title: 'Full Pattern Match Found',
      beginner: {
        explanation: `Success! Every single letter of the pattern was found matching in the text starting at index ${step.matchStart ?? step.textIndex}.`,
        concept: 'Complete Substring Match',
        benefit: 'Identifies the exact starting location of the target string in the document.',
        complexityInsight: 'All M pattern characters successfully matched the text substring.',
      },
      intermediate: {
        explanation: `A full match occurs at shift index ${step.matchStart ?? step.textIndex}. All M characters P[0..M-1] match T[s..s+M-1]. The occurrence is recorded into the results list.`,
        concept: 'Window Match Recording',
        benefit: 'Finds multiple occurrences across the text by continuing search after registering the match.',
        complexityInsight: 'Found match in M comparisons for this window. Naive then slides the window by 1 to find subsequent overlapping occurrences.',
      },
      expert: {
        explanation: `Full homomorphism confirmed: T[s..s+M-1] == P[0..M-1] at shift s = ${step.matchStart ?? step.textIndex}. Match index is appended to the match array.`,
        concept: 'Terminal State Acceptance',
        benefit: 'Supports complete multi-match discovery throughout the input string.',
        complexityInsight: 'To find all occurrences, Naive resets to shift s + 1. If overlapping patterns exist, it re-verifies characters repeatedly.',
      },
    }),

    shift_window: (step) => ({
      title: 'Slide Window by 1 Position',
      beginner: {
        explanation: `The algorithm moves the pattern one step to the right (by 1 index) and begins checking again from the very first letter.`,
        concept: 'Step-by-Step Sliding Window',
        benefit: 'Ensures no possible match location in the text is missed.',
        complexityInsight: 'Sliding by 1 is the safest approach, though it is the slowest among all string matching algorithms.',
      },
      intermediate: {
        explanation: `Shift s advances from ${step.shiftFrom ?? '?'} to ${step.shiftTo ?? (step.shiftFrom !== null ? step.shiftFrom + 1 : '?')}. The pattern index resets to 0. Text pointer resumes at the new window start.`,
        concept: 'Unit Step Window Shift',
        benefit: 'Requires zero preprocessing tables and O(1) extra memory.',
        complexityInsight: 'Because it advances by only 1 unit regardless of prior matches, it tests N - M + 1 windows in total.',
      },
      expert: {
        explanation: `Shift transformation s <- s + 1. Pattern pointer resets to j = 0. Without precomputed failure functions (such as KMP \u03c0-table), safe shift increment is strictly bound to \u0394s = 1.`,
        concept: 'Conservative Monotonic Shift Increment',
        benefit: 'Minimal asymptotic space overhead: Space complexity is strictly O(1).',
        complexityInsight: 'Missed opportunity: Any information gained during partial match of length k is discarded, resulting in Omega(N * M) worst-case time on repetitive inputs.',
      },
    }),
  },

  kmp: {
    compare_match: (step) => ({
      title: 'KMP: Character Match',
      beginner: {
        explanation: `Match! Text letter '${step.textChar ?? '?'}' equals pattern letter '${step.patternChar ?? '?'}' at index ${step.patternIndex}. Both pointers step forward.`,
        concept: 'Progress Along Pattern Prefix',
        benefit: 'Moves one step closer to matching the entire pattern without rolling back the text reader.',
        complexityInsight: 'Takes 1 comparison. The text reading cursor moves steadily forward and never steps backwards.',
      },
      intermediate: {
        explanation: `T[${step.textIndex}] matches P[${step.patternIndex}]. Both text pointer i and pattern pointer j advance (i -> ${step.textIndex + 1}, j -> ${step.patternIndex + 1}).`,
        concept: 'Prefix State Extension',
        benefit: 'KMP maintains progress in the pattern automaton without needing to re-read any text characters.',
        complexityInsight: 'Each match increases the matching prefix length j. If j reaches pattern length M, a full occurrence is detected.',
      },
      expert: {
        explanation: `Deterministic transition: State \u03b4(j, T[i]) = j + 1 where T[${step.textIndex}] == P[${step.patternIndex}]. Text index i and pattern state j advance synchronously.`,
        concept: 'DFA State Transition on Match',
        benefit: 'Text index i is strictly monotonic (non-decreasing), ensuring linear streaming capability (ideal for unseekable streams).',
        complexityInsight: 'In KMP, the text pointer i never decreases. Total increments of i are exactly N, which guarantees linear time overall.',
      },
    }),

    compare_mismatch: (step) => ({
      title: 'KMP: Mismatch Encountered',
      beginner: {
        explanation: `Mismatch at pattern position ${step.patternIndex}! Instead of starting over from scratch, KMP looks up its precomputed 'cheat sheet' (LPS table) to see how far it can safely jump.`,
        concept: 'Smart Mismatch Recovery',
        benefit: 'Avoids re-reading text characters that were already matched earlier.',
        complexityInsight: 'Saves time by jumping directly to the next viable candidate position using precomputed overlap knowledge.',
      },
      intermediate: {
        explanation: `Mismatch at T[${step.textIndex}] != P[${step.patternIndex}]. Rather than resetting text pointer i back to the start, KMP consults the LPS (Longest Prefix Suffix) table at index ${Math.max(0, step.patternIndex - 1)}.`,
        concept: 'LPS Fallback Lookup',
        benefit: 'Preserves the longest prefix of pattern that matches a suffix of the characters already read.',
        complexityInsight: 'Text pointer i stays in place; only pattern pointer j decreases to lps[j - 1], preserving O(N) linear time.',
      },
      expert: {
        explanation: `Failure function triggered: T[${step.textIndex}] != P[${step.patternIndex}]. The failure function \u03c0[j-1] yields the length of the longest proper prefix of P[0..j-1] that is also a suffix of P[0..j-1].`,
        concept: 'Border-Preserving Failure Function',
        benefit: 'Prevents redundant comparisons by maximizing safe shift length while preserving matching sub-borders.',
        complexityInsight: 'The potential function \u03a6 = 2i - j shows that amortized comparisons per text character is at most 2. Total comparisons <= 2N.',
      },
    }),

    lps_shift: (step, algoMeta) => ({
      title: 'KMP: Smart LPS Shift',
      beginner: {
        explanation: `KMP consulted the LPS table and jumped the pattern to index ${algoMeta.to_j ?? step.patternIndex}. The text pointer did not have to move backwards at all!`,
        concept: 'Prefix-Suffix Reuse',
        benefit: 'We keep the letters that already matched and immediately continue checking from there.',
        complexityInsight: 'This smart jump is why KMP is much faster than brute force search.',
      },
      intermediate: {
        explanation: `LPS lookup fallback: j shifted from ${algoMeta.from_j ?? '?'} down to ${algoMeta.to_j ?? step.patternIndex} (value from lps[${algoMeta.lps_index ?? Math.max(0, (algoMeta.from_j ?? 1) - 1)}]). Text pointer i = ${step.textIndex} remains unchanged.`,
        concept: 'Pattern Alignment by Border Length',
        benefit: 'Skips shifts that are mathematically guaranteed to fail based on the pattern internal symmetry.',
        complexityInsight: 'Pattern pointer j decreases, but since j >= 0 and each text step advances i, j can decrease at most N times in total across the entire algorithm run.',
      },
      expert: {
        explanation: `Shift update: j \u2190 \u03c0[${algoMeta.lps_index ?? Math.max(0, (algoMeta.from_j ?? 1) - 1)}] = ${algoMeta.to_j ?? step.patternIndex}. Substring P[0..${Math.max(0, (algoMeta.to_j ?? 1) - 1)}] is guaranteed to match T[i-${algoMeta.to_j ?? 0}..i-1], so re-verification is omitted.`,
        concept: 'Border Invariant Maintenance',
        benefit: 'Maintains optimal shift without any backtrack on input stream T. Highly cache-friendly and streamable.',
        complexityInsight: 'Amortized analysis via potential method: \u03c0-shifts reduce the potential \u03a6 = j. Thus total number of \u03c0-shifts across entire execution is strictly bounded by N.',
      },
    }),

    advance_text: (step) => ({
      title: 'KMP: Advance Text Pointer',
      beginner: {
        explanation: `Since the very first letter of the pattern did not match, KMP simply steps forward to the next letter in the text.`,
        concept: 'Text Pointer Progression',
        benefit: 'Quickly skips characters that cannot start any valid pattern match.',
        complexityInsight: `1 comparison used. Moves to text index ${step.textIndex}.`,
      },
      intermediate: {
        explanation: `Pattern pointer j is at index 0 and T[${step.shiftFrom ?? step.textIndex - 1}] != P[0]. With no prefix overlap available, text pointer i advances from ${step.shiftFrom ?? step.textIndex - 1} to ${step.textIndex}.`,
        concept: 'Zero-Border Text Advancement',
        benefit: 'Ensures progress when no partial match exists.',
        complexityInsight: 'Consumes 1 text character in O(1) time without pattern state rollback.',
      },
      expert: {
        explanation: `Base state mismatch: j = 0 and T[${step.shiftFrom ?? step.textIndex - 1}] != P[0]. The automaton cannot transition to state 1, so the window advances by incrementing i \u2190 i + 1.`,
        concept: 'Automaton Ground State Reset',
        benefit: 'Enforces strict progress on text index i when state space is at origin j = 0.',
        complexityInsight: 'Text pointer increment is strictly monotonic, maintaining the O(N) upper bound.',
      },
    }),

    match_found: (step) => ({
      title: 'KMP: Full Match Confirmed',
      beginner: {
        explanation: `Found the full pattern! KMP matched all characters ending at text position ${step.matchEnd ?? step.textIndex}. Then it uses the LPS table to find the next possible match.`,
        concept: 'Subpattern Recognition',
        benefit: 'Instantly identifies pattern instances and efficiently prepares for overlapping matches.',
        complexityInsight: 'All M characters verified in linear time.',
      },
      intermediate: {
        explanation: `Full match verified at text start index ${step.matchStart ?? step.textIndex}. KMP records the match and updates pattern pointer j = lps[M - 1] to continue finding overlapping matches.`,
        concept: 'Multi-Match LPS Continuity',
        benefit: 'Enables overlapping match discovery without restarting the search from the beginning.',
        complexityInsight: 'Pattern pointer j jumps to lps[M - 1], avoiding an expensive full reset to j = 0.',
      },
      expert: {
        explanation: `Match discovered at shift s = ${step.matchStart ?? step.textIndex}. Terminal state j = M reached. Next search state is set to j \u2190 \u03c0[M - 1], seamlessly preserving overlapping periodic prefixes.`,
        concept: 'Periodic Pattern Continuance',
        benefit: 'Handles periodic and repetitive patterns (such as finding "AAAA" in "AAAAAA") with optimal O(N) performance.',
        complexityInsight: 'Total execution time for finding all occurrences remains strictly O(N + M), regardless of the number of matches found.',
      },
    }),
  },

  rabin_karp: {
    init_hashes: (step, algoMeta) => ({
      title: 'Rabin-Karp: Compute Initial Hashes',
      beginner: {
        explanation: `Rabin-Karp converts the pattern and the first chunk of text into fingerprint numbers (hashes). Comparing numbers is much faster than comparing letter by letter!`,
        concept: 'Fingerprint Hashing Analogy',
        benefit: 'Replaces character-by-character checking with quick numerical checks.',
        complexityInsight: 'Takes O(M) time to compute initial polynomial hash values for both strings.',
      },
      intermediate: {
        explanation: `Initial polynomial hash computed for Pattern (hash = ${algoMeta.pattern_hash ?? '?'}) and first text window T[${step.windowStart ?? 0}..${step.windowEnd ?? 0}] (hash = ${algoMeta.window_hash ?? algoMeta.initial_window_hash ?? '?'}) using base ${algoMeta.hash_base ?? 256} and modulus ${algoMeta.hash_modulus ?? 101}.`,
        concept: 'Polynomial Rolling Hash Initialization',
        benefit: 'Establishes the hash values so subsequent windows can be evaluated in O(1) time using rolling hash math.',
        complexityInsight: 'Initial calculation costs O(M) operations, after which each slide costs only O(1).',
      },
      expert: {
        explanation: `Horner's rule hash initialization: H(P) = \u2211(P[i] * d^(M-1-i)) mod q. Base d = ${algoMeta.hash_base ?? 256}, modulus prime q = ${algoMeta.hash_modulus ?? 101}. Precomputes h = d^(M-1) mod q.`,
        concept: 'Algebraic Fingerprinting (Karp-Rabin)',
        benefit: 'Maps string universe \u03a3^M to modular residue field Z_q, enabling constant-time window equivalence tests.',
        complexityInsight: 'Precomputation is Theta(M). The prime modulus q is selected large enough to minimize spurious collision probability.',
      },
    }),

    hash_check: (step, algoMeta) => {
      const hashesMatch = algoMeta.hashes_match ?? Boolean(step.matched);
      return {
        title: 'Rabin-Karp: Hash Comparison',
        beginner: {
          explanation: `Checking hash fingerprints: Current window hash (${algoMeta.window_hash ?? '?'}) ${hashesMatch ? 'MATCHES' : 'DOES NOT MATCH'} pattern hash (${algoMeta.pattern_hash ?? '?'}).`,
          concept: 'Fast Fingerprint Check',
          benefit: 'If the hashes do not match, we know immediately that the strings cannot match, without looking at a single letter!',
          complexityInsight: 'Comparison of two integers takes O(1) time.',
        },
        intermediate: {
          explanation: `Comparing window hash H(T[${step.windowStart ?? '?'}..${step.windowEnd ?? '?'}]) = ${algoMeta.window_hash ?? '?'} with target pattern hash H(P) = ${algoMeta.pattern_hash ?? '?'}. Hashes ${hashesMatch ? 'equal \u2192 verifying characters' : 'differ \u2192 skip window'}.`,
          concept: 'Hash-Based Filter Verification',
          benefit: 'Filters out 99%+ of non-matching windows in O(1) time without touching characters.',
          complexityInsight: 'A hash mismatch safely eliminates the window in constant O(1) time.',
        },
        expert: {
          explanation: `Residue comparison: H_w \u2261 H_p (mod q). ${hashesMatch ? 'Congruence holds: full character-by-character verification required to resolve potential hash collision.' : 'Residues differ: guarantees T[s..s+M-1] \u2260 P by contrapositive of hashing theorem.'}`,
          concept: 'Probabilistic Filter & Modulo Congruence',
          benefit: 'High-speed rejection of negative instances. Average-case time complexity drops to O(N + M).',
          complexityInsight: 'False positive rate is bounded by O(1/q) when q is prime and characters are uniformly distributed.',
        },
      };
    },

    char_verify_match: (step) => ({
      title: 'Rabin-Karp: Character Verification Match',
      beginner: {
        explanation: `Because the hashes matched, Rabin-Karp checks each character to be 100% sure. Letter '${step.textChar ?? '?'}' matches '${step.patternChar ?? '?'}'!`,
        concept: 'Verification Safeguard',
        benefit: 'Guarantees no false alarms caused by hash collisions.',
        complexityInsight: 'Verifies characters one-by-one only when hashes match.',
      },
      intermediate: {
        explanation: `Verifying candidate window at index ${step.textIndex}: Character T[${step.textIndex}] == P[${step.patternIndex}]. Advancing verification pointer.`,
        concept: 'Deterministic Collision Guard',
        benefit: 'Ensures the algorithm remains exact and deterministic despite using a hash table approach.',
        complexityInsight: 'Costs 1 comparison. In the best case where collisions are rare, this verification occurs only on true matches.',
      },
      expert: {
        explanation: `Verifying candidate isomorphism: T[${step.textIndex}] == P[${step.patternIndex}]. Hash congruence is necessary but insufficient; exact character comparison eliminates modulo collisions.`,
        concept: 'Exact Verification Step',
        benefit: 'Provides deterministic accuracy over probabilistic hashing.',
        complexityInsight: 'Total verification cost across the algorithm is O(M * (matches + collisions)). With good hash distribution, this is O(M).',
      },
    }),

    char_verify_mismatch: (step, algoMeta) => ({
      title: 'Rabin-Karp: Hash Collision (Spurious Hit)',
      beginner: {
        explanation: `False alarm! The hash numbers were identical, but the actual letters did not match ('${step.textChar ?? '?'}' != '${step.patternChar ?? '?'}'). This is called a hash collision.`,
        concept: 'Hash Collision',
        benefit: 'Detects and handles collisions safely without returning wrong results.',
        complexityInsight: 'Occurs occasionally because multiple different words can result in the same hash number.',
      },
      intermediate: {
        explanation: `Spurious hit detected at shift ${step.windowStart ?? '?'}: Window hash equaled pattern hash (${algoMeta.window_hash ?? '?'}), but character comparison failed at P[${step.patternIndex}] != T[${step.textIndex}].`,
        concept: 'Spurious Hit Resolution',
        benefit: 'Prevents false positives by verifying characters whenever a hash collision occurs.',
        complexityInsight: 'If collisions occur too frequently, Rabin-Karp degrades toward O(N * M) time complexity.',
      },
      expert: {
        explanation: `Hash collision: H(T[s..s+M-1]) \u2261 H(P) (mod q), but T[s..s+M-1] \u2260 P. Modulo aliasing caused two distinct strings to map to the same residue in Z_q.`,
        concept: 'Spurious Hit (Aliasing)',
        benefit: 'Maintains algorithm soundness by aborting invalid candidate windows.',
        complexityInsight: 'Probability of collision per window is bounded by M / q. Choosing a large prime q minimizes collision frequency.',
      },
    }),

    rolling_hash_update: (step, algoMeta) => ({
      title: 'Rabin-Karp: O(1) Rolling Hash Update',
      beginner: {
        explanation: `Like sliding a window, Rabin-Karp subtracts the letter that exited on the left and adds the new letter entering on the right. New hash: ${algoMeta.new_hash ?? '?'}!`,
        concept: 'Rolling Calculation Magic',
        benefit: 'Recalculates the hash in a single instant instead of re-reading all letters from scratch.',
        complexityInsight: 'Operates in O(1) constant time per slide.',
      },
      intermediate: {
        explanation: `Rolling hash update: Subtracted outgoing character '${algoMeta.char_leaving ?? '?'}' (val * d^(M-1)) and added incoming character '${algoMeta.char_entering ?? '?'}' in O(1) arithmetic time. New hash: ${algoMeta.new_hash ?? '?'}.`,
        concept: 'Rolling Hash Sliding Window Formula',
        benefit: 'Computes new window hash in O(1) rather than O(M) time.',
        complexityInsight: 'Formula: H_next = (d * (H_prev - T[s]*d^(M-1)) + T[s+M]) mod q. Enables total search time to remain O(N + M).',
      },
      expert: {
        explanation: `Constant-time sliding update: H(s+1) = [d * (H(s) - T[s] * h) + T[s+M]] mod q, where h = d^(M-1) mod q. Shift s advances from ${step.shiftFrom ?? '?'} to ${step.shiftTo ?? '?'}.`,
        concept: 'Horner Field Transformation',
        benefit: 'Decouples window evaluation cost from pattern length M, achieving O(1) per-window transition.',
        complexityInsight: 'Transforms an O(N * M) window scanning problem into an O(N) rolling arithmetic pipeline.',
      },
    }),

    match_found: (step) => ({
      title: 'Rabin-Karp: Pattern Match Confirmed',
      beginner: {
        explanation: `Match verified! Both the hash numbers and every individual character matched at position ${step.matchStart ?? step.textIndex}.`,
        concept: 'Verified Pattern Match',
        benefit: 'Accurately pinpoints pattern instances with numerical verification.',
        complexityInsight: 'Successfully confirmed match in O(M) character checks.',
      },
      intermediate: {
        explanation: `Match confirmed at shift ${step.matchStart ?? step.textIndex}. Both hash equality and character-by-character identity were validated.`,
        concept: 'Dual-Stage Verification Success',
        benefit: 'Combines the speed of hash filtering with the safety of exact verification.',
        complexityInsight: 'Match added to result set. Rolling hash advances to continue scanning for additional occurrences.',
      },
      expert: {
        explanation: `Exact match accepted at index s = ${step.matchStart ?? step.textIndex}. T[s..s+M-1] \u2261 P (mod q) and T[s..s+M-1] == P. State appended to match array.`,
        concept: 'Validated Modular Congruence',
        benefit: 'Demonstrates the power of randomized/algebraic algorithms in algorithmic search.',
        complexityInsight: 'Average runtime remains O(N + M) under the assumption of uniform hash distribution.',
      },
    }),
  },

  boyer_moore: {
    align_window: (step) => ({
      title: 'Boyer-Moore: Align Search Window',
      beginner: {
        explanation: `Boyer-Moore places the pattern at shift position ${step.windowStart ?? step.textIndex}. Key twist: It will inspect letters from RIGHT TO LEFT, starting from the end of the pattern!`,
        concept: 'Right-to-Left Inspection Strategy',
        benefit: "Checking the end first allows massive leaps forward if the last letter doesn't appear anywhere in the pattern.",
        complexityInsight: 'Positions the window for right-to-left character scanning.',
      },
      intermediate: {
        explanation: `Aligning pattern window at shift s = ${step.windowStart ?? step.textIndex}. Boyer-Moore will compare characters backwards from pattern index j = ${step.patternIndex} down toward 0.`,
        concept: 'Reverse Character Scanning',
        benefit: 'Maximizes information gain on early mismatch, enabling shifts up to length M in a single step.',
        complexityInsight: 'Aligning at shift s sets the text pointer to s + M - 1 for the initial comparison.',
      },
      expert: {
        explanation: `Search window aligned at shift s = ${step.windowStart ?? step.textIndex}. Comparison cursor initialized at rightmost position j = M - 1, text index i = s + M - 1. Prepares Bad Character rule evaluation.`,
        concept: 'Right-to-Left Heuristic Alignment',
        benefit: 'Provides the foundation for sub-linear average time complexity O(N / M).',
        complexityInsight: 'Unlike left-to-right algorithms, Boyer-Moore prioritizes the tail of the pattern to maximize skip distance.',
      },
    }),

    compare_match: (step) => ({
      title: 'Boyer-Moore: Right-to-Left Match',
      beginner: {
        explanation: `Match from the back! Text letter '${step.textChar ?? '?'}' matches pattern letter '${step.patternChar ?? '?'}' at index j = ${step.patternIndex}. Pointer moves left to check the preceding letter.`,
        concept: 'Backward Match Verification',
        benefit: 'Continues verifying the candidate window backwards toward the first letter.',
        complexityInsight: '1 comparison completed. Pattern pointer j decrements by 1.',
      },
      intermediate: {
        explanation: `Right-to-left match: T[${step.textIndex}] == P[${step.patternIndex}]. Comparison cursor j decrements (j -> ${step.patternIndex - 1}).`,
        concept: 'Suffix Verification Progression',
        benefit: 'Gradually confirms the matching suffix of the pattern.',
        complexityInsight: 'If all characters from j = M - 1 down to j = 0 match, a full occurrence is verified.',
      },
      expert: {
        explanation: `Suffix matching step: T[s + j] == P[j] for j = ${step.patternIndex}. The verified suffix length increases to M - j. Verification continues backwards toward j = 0.`,
        concept: 'Suffix Homomorphism Verification',
        benefit: 'Expands the verified suffix border.',
        complexityInsight: 'Takes 1 comparison. If a mismatch occurs later, both the Bad Character and Good Suffix heuristics can utilize the verified suffix.',
      },
    }),

    compare_mismatch: (step, algoMeta) => ({
      title: 'Boyer-Moore: Bad Character Shift',
      beginner: {
        explanation: `Mismatch on letter '${algoMeta.bad_char ?? step.textChar ?? '?'}'! Boyer-Moore checks its Bad Character table and leaps forward by ${algoMeta.calculated_shift ?? 1} positions in a single jump!`,
        concept: 'Bad Character Rule Leap',
        benefit: 'Skips multiple characters at once, bypassing useless comparisons entirely.',
        complexityInsight: `Jumped ahead by ${algoMeta.calculated_shift ?? 1} steps in a single move!`,
      },
      intermediate: {
        explanation: `Mismatch at T[${step.textIndex}] = '${algoMeta.bad_char ?? step.textChar ?? '?'}' != P[${step.patternIndex}]. Bad character table shows '${algoMeta.bad_char ?? step.textChar ?? '?'}' last appeared at pattern index ${algoMeta.last_occurrence ?? -1}. Calculated jump = max(1, ${step.patternIndex} - (${algoMeta.last_occurrence ?? -1})) = ${algoMeta.calculated_shift ?? 1}.`,
        concept: 'Bad Character Heuristic Rule',
        benefit: 'Aligns the mismatched text character with its rightmost appearance in the pattern, skipping invalid alignments.',
        complexityInsight: 'If the mismatched character does not exist in the pattern at all, the entire pattern skips past it (shift = j + 1).',
      },
      expert: {
        explanation: `Bad Character Heuristic evaluation: Mismatched text symbol c = '${algoMeta.bad_char ?? step.textChar ?? '?'}' at pattern index j = ${step.patternIndex}. Shift \u0394s = max(1, j - BadChar[c]) = ${algoMeta.calculated_shift ?? 1}. Shift s advances to ${step.shiftTo ?? '?'}.`,
        concept: 'Rightmost Occurrence Shift Formula',
        benefit: 'Yields large shift distances when characters are absent or appear early in the pattern.',
        complexityInsight: 'Enables sublinear O(N / M) best-case performance, as entire blocks of text characters are skipped without ever being examined.',
      },
    }),

    match_found: (step) => ({
      title: 'Boyer-Moore: Pattern Match Found',
      beginner: {
        explanation: `Match verified! All letters matched from right to left at starting position ${step.matchStart ?? step.textIndex}.`,
        concept: 'Complete Reverse Verification',
        benefit: 'Identifies the match with far fewer total comparisons than brute force.',
        complexityInsight: `Found match at shift ${step.matchStart ?? step.textIndex}.`,
      },
      intermediate: {
        explanation: `Full match confirmed at shift index s = ${step.matchStart ?? step.textIndex}. All characters matched from right to left (j = M - 1 down to 0).`,
        concept: 'Reverse Verification Termination',
        benefit: 'Demonstrates maximum efficiency by verifying suffix to prefix.',
        complexityInsight: 'The match is recorded. A post-match shift is calculated to search for subsequent matches.',
      },
      expert: {
        explanation: `Complete match accepted: T[s..s+M-1] == P[0..M-1] at shift s = ${step.matchStart ?? step.textIndex}. Index recorded in output array.`,
        concept: 'Terminal Match Acceptance',
        benefit: 'Records occurrence with minimal character comparisons.',
        complexityInsight: 'Post-match shift advances the window using bad character heuristic on the character following the pattern.',
      },
    }),

    post_match_shift: (step, algoMeta) => ({
      title: 'Boyer-Moore: Post-Match Window Advance',
      beginner: {
        explanation: `After finding a match, Boyer-Moore slides forward by ${algoMeta.shift_amount ?? 1} positions to keep searching for more occurrences.`,
        concept: 'Continuing Post-Match Search',
        benefit: 'Finds all matches throughout the text without restarting the search.',
        complexityInsight: `Advanced window by ${algoMeta.shift_amount ?? 1} positions.`,
      },
      intermediate: {
        explanation: `Post-match shift: Pattern shifts forward by ${algoMeta.shift_amount ?? 1} positions (from ${step.shiftFrom ?? '?'} to ${step.shiftTo ?? '?'}) using the bad character heuristic for characters past the match.`,
        concept: 'Post-Match Shift Calculation',
        benefit: 'Maintains optimal shift distance even after a complete match is found.',
        complexityInsight: 'Allows continuous linear scanning for multi-match scenarios.',
      },
      expert: {
        explanation: `Post-match advancement: Shift s \u2190 s + \u0394s where \u0394s = ${algoMeta.shift_amount ?? 1}. Heuristic safely advances beyond current match boundary while guarding against missing overlapping patterns.`,
        concept: 'Post-Acceptance Shift Invariant',
        benefit: 'Safely advances window across document length N.',
        complexityInsight: 'Guarantees that total search time across all matches remains optimal.',
      },
    }),
  },
};

/**
 * Fallback generator for unhandled or edge-case actions.
 */
function generateDefaultExplanation(
  algoName: string,
  step: AlgorithmStep,
  level: ExplanationLevel
): StepExplanation {
  const actionTitle = step.action
    ? step.action.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Execution Step';

  const baseTitle = `${algoName}: ${actionTitle}`;

  if (level === 'beginner') {
    return {
      title: baseTitle,
      action: step.action || 'step',
      explanation:
        step.description ||
        `The algorithm is currently executing step ${(step.step_index ?? 0) + 1} at text position ${step.textIndex}.`,
      concept: 'Algorithm Execution Flow',
      benefit: 'Advances the search process toward identifying all pattern occurrences.',
      complexityInsight: 'Each step processes string indices methodically to guarantee exact results.',
    };
  }

  if (level === 'intermediate') {
    return {
      title: baseTitle,
      action: step.action || 'step',
      explanation:
        step.description ||
        `Action '${step.action}' evaluated at text index ${step.textIndex}, pattern index ${step.patternIndex}.`,
      concept: 'State Transition & Pointer Movement',
      benefit: 'Maintains algorithmic state and guides the next decision in the search pipeline.',
      complexityInsight: 'Controls step count and total comparisons according to DAA principles.',
    };
  }

  // Expert
  return {
    title: baseTitle,
    action: step.action || 'step',
    explanation:
      step.description ||
      `Step ${step.step_index ?? 0}: Transition under action '${step.action}' with text pointer = ${step.textIndex}, pattern pointer = ${step.patternIndex}.`,
    concept: 'Invariant Maintenance & Automaton State',
    benefit: 'Enforces correctness invariants while bounding operational complexity.',
    complexityInsight: 'Contributes to overall asymptotic bounds (O(N) for KMP, O(N+M) average for Rabin-Karp / Boyer-Moore, O(NM) worst-case).',
  };
}

/**
 * Main service to resolve educational explanation for any algorithm step.
 */
export const explanationService = {
  getStepExplanation(
    algorithm: string,
    step: AlgorithmStep | null,
    level: ExplanationLevel = 'intermediate'
  ): StepExplanation {
    if (!step) {
      return {
        title: 'Algorithm Ready',
        action: 'ready',
        explanation:
          level === 'beginner'
            ? 'Click Play or Step Forward to watch how the algorithm searches through the text.'
            : level === 'intermediate'
            ? 'Playback ready. Step forward or play to trace pointer positions, comparisons, and shifts.'
            : 'Execution engine initialized. Step through execution to inspect invariant transitions, bounds, and state updates.',
        concept: 'String Pattern Matching Initialization',
        benefit:
          level === 'beginner'
            ? 'Helps you understand how algorithms find patterns step-by-step.'
            : 'Prepares data structures and pointers for asymptotic comparison.',
        complexityInsight: 'Execution complexity depends on algorithm design (O(NM) brute-force vs O(N+M) optimized).',
      };
    }

    const unifiedStep = normalizeTelemetryStep(step);
    const algoKey = normalizeAlgo(algorithm);
    const actionKey = unifiedStep.action ? unifiedStep.action.toLowerCase() : '';
    const algoMeta = unifiedStep.algorithmMetadata || {};

    const algoTemplates = explanationTemplates[algoKey];
    if (algoTemplates && algoTemplates[actionKey]) {
      const templateFn = algoTemplates[actionKey];
      const template = templateFn(unifiedStep, algoMeta);
      const levelData = template[level] || template.intermediate;

      return {
        title: template.title,
        action: unifiedStep.action,
        explanation: levelData.explanation,
        concept: levelData.concept,
        benefit: levelData.benefit,
        complexityInsight: levelData.complexityInsight,
      };
    }

    // Fallback to default generated explanation
    return generateDefaultExplanation(algorithm, unifiedStep, level);
  },
};
