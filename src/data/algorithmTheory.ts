import { COMPLEXITY_METADATA } from './complexityData';
import { NormalizedAlgorithmKey } from '../utils/telemetry';

export interface AlgorithmVisualAid {
  title: string;
  subtitle: string;
  flowSteps: { label: string; detail: string }[];
  exampleSnippet: string;
}

export interface AlgorithmCorrectness {
  summary: string;
  invariant: string;
  whySafe: string;
}

export interface AlgorithmTheoryEntry {
  id: NormalizedAlgorithmKey;
  name: string;
  shortName: string;
  badge: string;
  overview: string;
  strategy: string;
  coreIdea: string;
  intuitionSteps: string[];
  correctness: AlgorithmCorrectness;
  complexities: {
    best: string;
    average: string;
    worst: string;
    space: string;
    notes: string;
  };
  visualAid: AlgorithmVisualAid;
  advantages: string[];
  limitations: string[];
  applications: string[];
  whenToUse: string[];
  whenNotToUse: string[];
}

export const ALGORITHM_THEORY: AlgorithmTheoryEntry[] = [
  {
    id: 'naive',
    name: 'Naive String Matching',
    shortName: 'Naive',
    badge: 'Brute Force',
    overview:
      'The baseline sliding-window algorithm that checks every candidate alignment of pattern P inside text T from left to right without any preprocessing.',
    strategy: COMPLEXITY_METADATA.naive.strategy,
    coreIdea:
      'Place the pattern at every valid starting index s from 0 to n - m and compare characters sequentially until either a mismatch occurs or all m characters match.',
    intuitionSteps: [
      'Align pattern P[0..m-1] starting at text position s = 0.',
      'Compare T[s + j] with P[j] for j = 0, 1, ..., m - 1 from left to right.',
      'Stop comparing immediately if T[s + j] != P[j]; if all m characters match, record s.',
      'Advance the window by exactly 1 position (s = s + 1) and restart from j = 0.',
    ],
    correctness: {
      summary: 'Every alignment is examined, so no possible match can be skipped.',
      invariant:
        'Before testing shift s, every valid alignment index in [0, s - 1] has already been completely verified or refuted.',
      whySafe:
        'Because the window advances monotonically by Δs = 1 and each alignment checks characters sequentially from j = 0, every substring T[s..s+m-1] is tested exhaustively.',
    },
    complexities: {
      best: COMPLEXITY_METADATA.naive.best,
      average: COMPLEXITY_METADATA.naive.average,
      worst: COMPLEXITY_METADATA.naive.worst,
      space: COMPLEXITY_METADATA.naive.space,
      notes:
        'Best case O(n) occurs when P[0] mismatches immediately at every shift. Worst case O(nm) occurs on repetitive strings such as T = A...AB and P = A...AB.',
    },
    visualAid: {
      title: 'Sequential Alignment Flow',
      subtitle: 'Unit step sliding window (Δs = 1) with full reset on mismatch',
      flowSteps: [
        { label: 'Align Window s', detail: 'Compare T[s..s+m-1] vs P[0..m-1]' },
        { label: 'Left-to-Right Scan', detail: 'Check j = 0, 1, ... until mismatch' },
        { label: 'Shift by +1', detail: 'Reset j = 0 and test s + 1' },
      ],
      exampleSnippet: 's=0: [A A A B]  -> mismatch at j=3  =>  s=1: [A A A B]',
    },
    advantages: [
      'Zero preprocessing time and O(1) auxiliary memory.',
      'Trivial to implement and verify with minimal code overhead.',
      'Fast on short strings or large alphabets where first-character mismatches happen immediately.',
    ],
    limitations: [
      'Discards all information learned from partial prefix matches on mismatch.',
      'Degrades to O(nm) on repetitive patterns or DNA/binary alphabets.',
      'Re-reads overlapping text characters repeatedly across adjacent shifts.',
    ],
    applications: [
      'Small text/pattern lookups where preprocessing overhead outweighs search time.',
      'Baseline reference implementation for testing optimized string matchers.',
      'Memory-constrained embedded checks with tiny inputs.',
    ],
    whenToUse: [
      'Pattern and text lengths are small (e.g., tens of characters).',
      'One-off search where simplicity and O(1) space matter most.',
    ],
    whenNotToUse: [
      'Large texts or repetitive inputs (e.g., DNA sequences or log streams).',
      'Latency-sensitive pipelines vulnerable to O(nm) worst-case inputs.',
    ],
  },
  {
    id: 'kmp',
    name: 'Knuth-Morris-Pratt (KMP)',
    shortName: 'KMP',
    badge: 'Prefix Preprocessing',
    overview:
      'A strictly linear-time string matching algorithm that avoids redundant re-comparisons by precomputing internal self-overlaps of the pattern in an LPS (Longest Prefix Suffix) table.',
    strategy: COMPLEXITY_METADATA.kmp.strategy,
    coreIdea:
      'When a mismatch happens after matching j characters, the matched substring T[i-j..i-1] equals P[0..j-1]. Precomputed border lengths in lps[j - 1] tell us the longest proper prefix of P that can still align at text index i without moving i backwards.',
    intuitionSteps: [
      'Preprocess P in O(m) time to build lps[0..m-1], where lps[k] is the longest proper prefix of P[0..k] that is also a suffix.',
      'Compare T[i] and P[j] moving forward; on match, increment both i and j.',
      'If j reaches m, record a match at i - m and continue from j = lps[m - 1] to catch overlapping matches.',
      'On mismatch, if j > 0 set j = lps[j - 1] (keeping i fixed); if j == 0, advance i = i + 1.',
    ],
    correctness: {
      summary:
        'The LPS table guarantees skipped prefixes cannot begin a valid new match, so skipped comparisons are safe.',
      invariant:
        'At every step, P[0..j-1] matches the suffix of T[0..i-1] of length j, and no longer prefix of P aligns ending at i - 1.',
      whySafe:
        'Any shift between the previous alignment and i - lps[j - 1] would require a longer border of P[0..j-1] than lps[j - 1], which contradicts the maximality of the LPS array.',
    },
    complexities: {
      best: COMPLEXITY_METADATA.kmp.best,
      average: COMPLEXITY_METADATA.kmp.average,
      worst: COMPLEXITY_METADATA.kmp.worst,
      space: COMPLEXITY_METADATA.kmp.space,
      notes:
        'Preprocessing takes Θ(m) and matching takes Θ(n) because the potential 2i - j strictly increases on each comparison, guaranteeing O(n + m) even in adversarial inputs.',
    },
    visualAid: {
      title: 'Prefix → Suffix Fallback (LPS)',
      subtitle: 'Reuses matched border without backtracking text pointer i',
      flowSteps: [
        { label: 'Matched Prefix P[0..j-1]', detail: 'Equals T[i-j..i-1]' },
        { label: 'Consult lps[j - 1]', detail: 'Find longest proper prefix == suffix' },
        { label: 'Jump j → lps[j - 1]', detail: 'Text pointer i stays fixed' },
      ],
      exampleSnippet: 'P = A B A B C   lps = [0, 0, 1, 2, 0]   mismatch at j=4 => j = lps[3] = 2',
    },
    advantages: [
      'Guaranteed O(n + m) worst-case time across every input distribution.',
      'Text index i never moves backward, making KMP ideal for streaming data.',
      'Handles periodic and overlapping patterns cleanly via j = lps[m - 1].',
    ],
    limitations: [
      'Requires O(m) preprocessing time and O(m) extra space for the LPS array.',
      'Inspects every text character at least once, so it cannot achieve sub-linear O(n/m) skips like Boyer-Moore.',
    ],
    applications: [
      'Streaming text search and network packet inspection where backtracking is impossible.',
      'Repetitive inputs (DNA sequences, binary streams) requiring worst-case guarantees.',
      'Building block for Aho-Corasick multi-pattern automata.',
    ],
    whenToUse: [
      'You need strict O(n + m) worst-case latency regardless of input patterns.',
      'Text arrives sequentially as a stream without random-access buffering.',
    ],
    whenNotToUse: [
      'Large natural-language searches with long patterns where Boyer-Moore skips most characters.',
      'Multi-pattern batch filtering where Rabin-Karp or Aho-Corasick fits better.',
    ],
  },
  {
    id: 'rabin_karp',
    name: 'Rabin-Karp Algorithm',
    shortName: 'Rabin-Karp',
    badge: 'Rolling Hash',
    overview:
      'A hashing-based string search algorithm that compares numerical fingerprints of fixed-length substrings in O(1) time per window using a polynomial rolling hash.',
    strategy: COMPLEXITY_METADATA.rabin_karp.strategy,
    coreIdea:
      'Compute a modular polynomial hash for pattern P and each length-m window of T. Whenever window_hash != pattern_hash, the strings cannot match; only when hashes agree do we verify characters directly.',
    intuitionSteps: [
      'Compute H(P) and the initial window hash H(T[0..m-1]) modulo a prime q in O(m) time.',
      'At shift s, compare the integer hashes H(T[s..s+m-1]) and H(P) in O(1) time.',
      'If hashes match, compare characters one by one to rule out a spurious hash collision.',
      'Slide to shift s + 1 by subtracting the outgoing left character and adding the incoming right character in O(1) time.',
    ],
    correctness: {
      summary:
        'Hashes eliminate unlikely candidates, and character verification guarantees correctness even if hash collisions occur.',
      invariant:
        'Equal substrings always produce identical polynomial hashes under the same base and modulus; unequal hashes strictly imply unequal substrings.',
      whySafe:
        'A mismatch in hash values guarantees zero false negatives, while explicit character-by-character verification upon hash equality eliminates all false positives from collisions.',
    },
    complexities: {
      best: COMPLEXITY_METADATA.rabin_karp.best,
      average: COMPLEXITY_METADATA.rabin_karp.average,
      worst: COMPLEXITY_METADATA.rabin_karp.worst,
      space: COMPLEXITY_METADATA.rabin_karp.space,
      notes:
        'Average case is O(n + m) with O(1) rolling hash updates. Worst case O(nm) occurs when repeated hash collisions trigger character verification at nearly every window.',
    },
    visualAid: {
      title: 'Rolling Hash Pipeline',
      subtitle: 'O(1) modular slide + character verification on hash match',
      flowSteps: [
        { label: 'Compare Hashes', detail: 'H(window) == H(P) ?' },
        { label: 'Equal → Verify Chars', detail: 'Confirm match or flag spurious hit' },
        { label: 'Roll Hash in O(1)', detail: 'Drop T[s]·d^(m-1), add T[s+m] mod q' },
      ],
      exampleSnippet: 'H(s+1) = (d · (H(s) − T[s]·h) + T[s+m]) mod q',
    },
    advantages: [
      'O(1) rolling hash transition decouples window filtering cost from pattern length m.',
      'Uses O(1) auxiliary space.',
      'Naturally extends to multi-pattern matching (hash set lookup) and 2D pattern matching.',
    ],
    limitations: [
      'Worst-case O(nm) if a small modulus or adversarial input causes frequent collisions.',
      'Modular arithmetic adds constant-factor overhead compared to direct character jumps on short patterns.',
    ],
    applications: [
      'Plagiarism detection and document similarity fingerprinting.',
      'Searching for a set of many equal-length patterns simultaneously.',
      '2D matrix / image sub-block matching.',
    ],
    whenToUse: [
      'Matching multiple patterns simultaneously against the same text.',
      'Substring deduplication, rolling checksums, or plagiarism scanning.',
    ],
    whenNotToUse: [
      'Single-pattern adversarial workloads where worst-case O(nm) collisions are unacceptable.',
      'Tiny moduli or hash-attackable untrusted inputs.',
    ],
  },
  {
    id: 'boyer_moore',
    name: 'Boyer-Moore (Bad Character)',
    shortName: 'Boyer-Moore',
    badge: 'Heuristic Jump',
    overview:
      'A high-speed string matching algorithm that scans the pattern from right to left and uses a precomputed Bad Character table to leap across large portions of the text without inspecting every character.',
    strategy: COMPLEXITY_METADATA.boyer_moore.strategy,
    coreIdea:
      'Comparing from the end of the pattern (j = m - 1 down to 0) exposes mismatches early. When T[s + j] mismatches, the Bad Character heuristic aligns that text symbol with its rightmost occurrence in P—or jumps past T[s + j] entirely if absent.',
    intuitionSteps: [
      'Precompute badChar[c] storing the rightmost index of each character c in P (or -1 if absent).',
      'Align P at shift s and compare characters backwards from j = m - 1 down to 0.',
      'If all characters match, record s and advance past the match using bad character lookahead.',
      'On mismatch at j with bad character c = T[s + j], shift forward by Δs = max(1, j - badChar[c]).',
    ],
    correctness: {
      summary:
        'The Bad Character heuristic never skips a valid match because shifts are computed using the last occurrence information.',
      invariant:
        'Any alignment between s + 1 and s + Δs - 1 would place a character P[k] (with k > badChar[c]) onto T[s + j] = c, which is impossible because c does not appear to the right of badChar[c] in P.',
      whySafe:
        'Because badChar[c] stores the rightmost index of c in P, jumping to align badChar[c] with s + j (clamped by max(1, ...)) cannot leap over any valid alignment where T[s + j] could match.',
    },
    complexities: {
      best: COMPLEXITY_METADATA.boyer_moore.best,
      average: COMPLEXITY_METADATA.boyer_moore.average,
      worst: COMPLEXITY_METADATA.boyer_moore.worst,
      space: COMPLEXITY_METADATA.boyer_moore.space,
      notes:
        'Achieves sub-linear O(n/m) comparisons when mismatched tail characters do not occur in P. Using only the Bad Character rule, repetitive inputs (e.g., AAAAA / AAA) still take O(nm) worst-case time.',
    },
    visualAid: {
      title: 'Right-to-Left Scan & Bad Character Jump',
      subtitle: 'Inspect tail first (j = m - 1 → 0) to maximize skip distance',
      flowSteps: [
        { label: 'Scan Right → Left', detail: 'Start at j = m - 1 down to 0' },
        { label: 'Bad Char Lookup', detail: 'c = T[s + j] → badChar[c]' },
        { label: 'Jump Δs', detail: 'Δs = max(1, j − badChar[c])' },
      ],
      exampleSnippet: 'T[s+5]=X not in NEEDLE (last=-1)  =>  Δs = max(1, 5 - (-1)) = 6',
    },
    advantages: [
      'Sub-linear O(n/m) performance in practice—longer patterns often search faster.',
      'Skips entire blocks of text characters without reading them.',
      'Industry standard baseline for text editors and grep-style search tools.',
    ],
    limitations: [
      'Bad Character heuristic alone degrades to O(nm) on small alphabets with repeated characters.',
      'Requires O(|Σ|) space for the bad-character lookup structure and random access to text T.',
    ],
    applications: [
      'Text editors (Ctrl+F find), IDE search, and command-line utilities (grep).',
      'Large natural-language document search with moderate-to-long patterns.',
    ],
    whenToUse: [
      'Searching long natural-language or ASCII/Unicode texts with random access.',
      'Medium-to-long patterns where large bad-character skips happen frequently.',
    ],
    whenNotToUse: [
      'Unbuffered streaming data where right-to-left random access is unavailable.',
      'Small alphabets (e.g., binary/DNA) with repetitive worst-case inputs unless paired with Good Suffix / Galil rules.',
    ],
  },
];
