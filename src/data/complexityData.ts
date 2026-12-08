import { normalizeAlgorithmKey, NormalizedAlgorithmKey } from '../utils/telemetry';

export interface AlgorithmComplexityMeta {
  id: NormalizedAlgorithmKey;
  name: string;
  strategy: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  description: string;
}

export const COMPLEXITY_METADATA: Record<NormalizedAlgorithmKey, AlgorithmComplexityMeta> = {
  naive: {
    id: 'naive',
    name: 'Naive String Matching',
    strategy: 'Brute Force',
    best: 'O(n)',
    average: 'O(nm)',
    worst: 'O(nm)',
    space: 'O(1)',
    description:
      'Checks every alignment from 0 to n - m sequentially without preprocessing or shift memory.',
  },
  kmp: {
    id: 'kmp',
    name: 'Knuth-Morris-Pratt (KMP)',
    strategy: 'Prefix Preprocessing',
    best: 'O(n)',
    average: 'O(n+m)',
    worst: 'O(n+m)',
    space: 'O(m)',
    description:
      'Precomputes the Longest Prefix Suffix (LPS) table so mismatches reuse matched prefixes without backtracking the text pointer.',
  },
  rabin_karp: {
    id: 'rabin_karp',
    name: 'Rabin-Karp Algorithm',
    strategy: 'Hashing',
    best: 'O(n+m)',
    average: 'O(n+m)',
    worst: 'O(nm)',
    space: 'O(1)',
    description:
      'Uses O(1) polynomial rolling hashes to filter candidate windows before character verification. Worst case O(nm) occurs due to repeated hash collisions.',
  },
  boyer_moore: {
    id: 'boyer_moore',
    name: 'Boyer-Moore (Bad Character)',
    strategy: 'Bad Character Heuristic',
    best: 'O(n/m)',
    average: 'Sub-linear',
    worst: 'O(nm)',
    space: 'O(|Σ|)',
    description:
      'Scans characters from right to left and uses the Bad Character table to skip impossible alignments in large jumps.',
  },
};

export function getComplexityMetadata(algorithm: string): AlgorithmComplexityMeta {
  const key = normalizeAlgorithmKey(algorithm) ?? 'naive';
  return COMPLEXITY_METADATA[key];
}

export interface ComplexityAnalysisInput {
  algorithm: string;
  textLength: number;
  patternLength: number;
  comparisons: number;
  shifts: number;
  matches: number;
  collisions?: number;
}

export function generateComplexityAnalysis({
  algorithm,
  textLength,
  patternLength,
  comparisons,
  shifts,
  matches,
  collisions,
}: ComplexityAnalysisInput): string {
  const key = normalizeAlgorithmKey(algorithm) ?? 'naive';

  if (patternLength === 0) {
    return `Search terminated immediately with 0 comparisons and 0 shifts because the pattern is empty (m = 0, n = ${textLength}).`;
  }

  if (patternLength > textLength) {
    return `Search terminated immediately with 0 comparisons and 0 shifts because pattern length (m = ${patternLength}) exceeds text length (n = ${textLength}).`;
  }

  switch (key) {
    case 'naive': {
      const avgCompsPerShift = shifts > 0 ? (comparisons / shifts).toFixed(2) : '0';
      return `Naive compared ${shifts} window alignment(s) sequentially across n = ${textLength} and m = ${patternLength}, performing ${comparisons} character comparison(s) (${avgCompsPerShift} per shift) and finding ${matches} match(es).`;
    }
    case 'kmp':
      return `KMP performed ${comparisons} character comparison(s) across ${shifts} shift event(s) for n = ${textLength}, m = ${patternLength}, finding ${matches} match(es) because the LPS table skipped repeated prefixes without rewinding the text index.`;
    case 'rabin_karp': {
      const collisionNote =
        typeof collisions === 'number'
          ? collisions > 0
            ? ` with ${collisions} spurious hash collision(s)`
            : ' with 0 hash collisions'
          : '';
      return `Rabin-Karp evaluated ${shifts} window hash(es) and spent ${comparisons} comparison(s) verifying candidate characters for n = ${textLength}, m = ${patternLength}, finding ${matches} match(es)${collisionNote} because rolling hashes filtered non-matching windows.`;
    }
    case 'boyer_moore':
      return `Boyer-Moore evaluated ${shifts} alignment(s) and ${comparisons} right-to-left character comparison(s) for n = ${textLength}, m = ${patternLength}, finding ${matches} match(es) by skipping non-viable windows using the Bad Character heuristic.`;
  }
}
