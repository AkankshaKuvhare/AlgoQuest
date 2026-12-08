import { AlgorithmStep } from '../types';

export interface LiveMetrics {
  comparisons: number;
  shifts: number;
  matchesFound: number;
}

export type NormalizedAlgorithmKey = 'naive' | 'kmp' | 'rabin_karp' | 'boyer_moore';

/**
 * Backend actions that represent an actual character-by-character comparison.
 * Excludes non-character checks (e.g. hash_check, init_hashes, align_window, edge_case).
 */
export const COMPARISON_ACTIONS: ReadonlySet<string> = new Set([
  'compare_match',
  'compare_mismatch',
  'char_verify_match',
  'char_verify_mismatch',
]);

/**
 * Backend actions that record a confirmed full pattern match.
 */
export const MATCH_ACTIONS: ReadonlySet<string> = new Set(['match_found']);

/**
 * Genuine shift actions per algorithm matching backend shift counters 1:1.
 */
export const SHIFT_ACTIONS_BY_ALGORITHM: Record<NormalizedAlgorithmKey, ReadonlySet<string>> = {
  naive: new Set(['shift_window']),
  kmp: new Set(['lps_shift', 'advance_text', 'match_found']),
  rabin_karp: new Set(['hash_check']),
  boyer_moore: new Set(['align_window']),
};

/**
 * Fallback set of genuine window-shift actions when algorithm identity is omitted.
 */
export const GENERIC_SHIFT_ACTIONS: ReadonlySet<string> = new Set([
  'shift_window',
  'lps_shift',
  'advance_text',
  'align_window',
  'hash_check',
]);

/**
 * Normalizes algorithm display names or keys to a canonical identifier.
 */
export function normalizeAlgorithmKey(algorithm?: string): NormalizedAlgorithmKey | null {
  if (!algorithm) return null;
  const lower = algorithm.toLowerCase();
  if (lower.includes('kmp') || lower.includes('knuth')) return 'kmp';
  if (lower.includes('rabin') || lower.includes('karp')) return 'rabin_karp';
  if (lower.includes('boyer') || lower.includes('moore')) return 'boyer_moore';
  if (lower.includes('naive')) return 'naive';
  return null;
}

function inferAlgorithmKeyFromSteps(steps: AlgorithmStep[]): NormalizedAlgorithmKey | null {
  for (const step of steps) {
    if (step.action === 'align_window' || step.action === 'post_match_shift') return 'boyer_moore';
    if (step.action === 'init_hashes' || step.action === 'hash_check') return 'rabin_karp';
    if (step.action === 'lps_shift' || step.action === 'advance_text') return 'kmp';
    if (step.action === 'shift_window') return 'naive';
  }
  return null;
}

function getShiftDeltaForStep(
  step: AlgorithmStep,
  stepIndex: number,
  algoKey: NormalizedAlgorithmKey | null
): number {
  if (step.action === 'edge_case') return 0;

  if (algoKey === 'naive') {
    // Naive increments shifts at entry of initial window (step 0) and on each shift_window step.
    if (stepIndex === 0) return 1;
    return SHIFT_ACTIONS_BY_ALGORITHM.naive.has(step.action) ? 1 : 0;
  }

  if (algoKey) {
    return SHIFT_ACTIONS_BY_ALGORITHM[algoKey].has(step.action) ? 1 : 0;
  }

  return GENERIC_SHIFT_ACTIONS.has(step.action) ? 1 : 0;
}

/**
 * Counts cumulative character comparisons from step 0 up to endIndex (inclusive).
 */
export function countComparisons(steps: AlgorithmStep[], endIndex?: number): number {
  if (!steps || steps.length === 0) return 0;
  const limit = endIndex === undefined ? steps.length - 1 : Math.min(endIndex, steps.length - 1);
  let count = 0;
  for (let i = 0; i <= limit; i++) {
    if (COMPARISON_ACTIONS.has(steps[i].action)) {
      count++;
    }
  }
  return count;
}

/**
 * Counts cumulative window shifts from step 0 up to endIndex (inclusive).
 */
export function countShifts(
  steps: AlgorithmStep[],
  endIndex?: number,
  algorithm?: string
): number {
  if (!steps || steps.length === 0) return 0;
  const limit = endIndex === undefined ? steps.length - 1 : Math.min(endIndex, steps.length - 1);
  const algoKey = normalizeAlgorithmKey(algorithm) ?? inferAlgorithmKeyFromSteps(steps);
  let count = 0;
  for (let i = 0; i <= limit; i++) {
    count += getShiftDeltaForStep(steps[i], i, algoKey);
  }
  return count;
}

/**
 * Counts cumulative matches found from step 0 up to endIndex (inclusive).
 */
export function countMatches(steps: AlgorithmStep[], endIndex?: number): number {
  if (!steps || steps.length === 0) return 0;
  const limit = endIndex === undefined ? steps.length - 1 : Math.min(endIndex, steps.length - 1);
  let count = 0;
  for (let i = 0; i <= limit; i++) {
    if (MATCH_ACTIONS.has(steps[i].action)) {
      count++;
    }
  }
  return count;
}

/**
 * Computes live metrics at a specific stepIndex from telemetry actions.
 */
export function getLiveMetrics(
  steps: AlgorithmStep[],
  stepIndex: number,
  algorithm?: string
): LiveMetrics {
  if (!steps || steps.length === 0 || stepIndex < 0) {
    return { comparisons: 0, shifts: 0, matchesFound: 0 };
  }
  return {
    comparisons: countComparisons(steps, stepIndex),
    shifts: countShifts(steps, stepIndex, algorithm),
    matchesFound: countMatches(steps, stepIndex),
  };
}

/**
 * Builds an O(1)-lookup cumulative metrics cache once when execution data loads.
 */
export function buildCumulativeMetrics(
  steps: AlgorithmStep[],
  algorithm?: string
): LiveMetrics[] {
  if (!steps || steps.length === 0) return [];

  const algoKey = normalizeAlgorithmKey(algorithm) ?? inferAlgorithmKeyFromSteps(steps);
  const cache: LiveMetrics[] = new Array(steps.length);

  let comparisons = 0;
  let shifts = 0;
  let matchesFound = 0;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (COMPARISON_ACTIONS.has(step.action)) {
      comparisons++;
    }
    shifts += getShiftDeltaForStep(step, i, algoKey);
    if (MATCH_ACTIONS.has(step.action)) {
      matchesFound++;
    }

    cache[i] = { comparisons, shifts, matchesFound };
  }

  return cache;
}

/**
 * Builds an O(1)-lookup cumulative confirmed-match character index cache once when execution data loads.
 * Shares immutable Set references across non-match steps to avoid redundant allocations.
 */
export function buildCumulativeMatchIndices(
  steps: AlgorithmStep[],
  patternLength: number
): ReadonlySet<number>[] {
  if (!steps || steps.length === 0) return [];

  const cache: ReadonlySet<number>[] = new Array(steps.length);
  let currentSet = new Set<number>();

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (MATCH_ACTIONS.has(step.action)) {
      const nextSet = new Set(currentSet);
      const matchStart =
        typeof step.metadata?.match_index === 'number'
          ? step.metadata.match_index
          : step.text_index;

      for (let offset = 0; offset < patternLength; offset++) {
        nextSet.add(matchStart + offset);
      }
      currentSet = nextSet;
    }
    cache[i] = currentSet;
  }

  return cache;
}
