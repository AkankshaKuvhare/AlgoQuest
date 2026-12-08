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

const LEGACY_COMMON_META_KEYS = new Set([
  'shift',
  'from_shift',
  'to_shift',
  'match_index',
  'text_idx',
  'pattern_idx',
  'char_text',
  'char_pat',
  'char_t',
  'char_p',
]);

/**
 * Backward-compatibility normalizer: guarantees every step conforms to the
 * unified telemetry contract even when consuming legacy step payloads.
 */
export function normalizeTelemetryStep(
  raw: AlgorithmStep,
  text = '',
  pattern = ''
): AlgorithmStep {
  if (
    typeof raw.textIndex === 'number' &&
    typeof raw.patternIndex === 'number' &&
    typeof raw.comparison === 'boolean' &&
    raw.algorithmMetadata !== undefined
  ) {
    return raw;
  }

  const action = raw.action ?? '';
  const textIndex = raw.textIndex ?? raw.text_index ?? 0;
  const patternIndex = raw.patternIndex ?? raw.pattern_index ?? 0;
  const matched = raw.matched !== undefined ? raw.matched : (raw.comparison_result ?? null);
  const legacyMeta = raw.metadata ?? {};
  const m = pattern.length;
  const n = text.length;
  const isEdgeCase = action === 'edge_case' || (m > 0 && n > 0 && m > n);
  const comparison = raw.comparison ?? COMPARISON_ACTIONS.has(action);

  let windowStart: number | null = raw.windowStart ?? null;
  let windowEnd: number | null = raw.windowEnd ?? null;
  if (windowStart === null && !isEdgeCase) {
    if (typeof legacyMeta.shift === 'number') windowStart = legacyMeta.shift;
    else if (typeof legacyMeta.to_shift === 'number') windowStart = legacyMeta.to_shift;
    else if (typeof legacyMeta.match_index === 'number') windowStart = legacyMeta.match_index;
    else if (action === 'post_match_shift' && typeof legacyMeta.from_shift === 'number') {
      windowStart = legacyMeta.from_shift + Number(legacyMeta.shift_amount ?? 0);
    } else {
      windowStart = textIndex - patternIndex;
    }
    if (m > 0) {
      windowEnd = windowStart + m - 1;
    }
  }

  let shiftFrom: number | null = raw.shiftFrom ?? null;
  let shiftTo: number | null = raw.shiftTo ?? null;
  if (shiftFrom === null && shiftTo === null) {
    if (action === 'shift_window' || action === 'rolling_hash_update') {
      shiftFrom = typeof legacyMeta.from_shift === 'number' ? legacyMeta.from_shift : null;
      shiftTo = typeof legacyMeta.to_shift === 'number' ? legacyMeta.to_shift : null;
    } else if (action === 'post_match_shift' && typeof legacyMeta.from_shift === 'number') {
      shiftFrom = legacyMeta.from_shift;
      shiftTo = legacyMeta.from_shift + Number(legacyMeta.shift_amount ?? 0);
    } else if (action === 'lps_shift' && typeof legacyMeta.from_j === 'number' && typeof legacyMeta.to_j === 'number') {
      shiftFrom = textIndex - legacyMeta.from_j;
      shiftTo = textIndex - legacyMeta.to_j;
    } else if (action === 'advance_text') {
      shiftFrom = textIndex - 1;
      shiftTo = textIndex;
    }
  }

  const matchStart =
    raw.matchStart !== undefined
      ? raw.matchStart
      : action === 'match_found'
      ? (typeof legacyMeta.match_index === 'number' ? legacyMeta.match_index : textIndex)
      : null;

  const matchEnd =
    raw.matchEnd !== undefined
      ? raw.matchEnd
      : matchStart !== null
      ? (m > 0 ? matchStart + m - 1 : matchStart)
      : null;

  const textChar =
    raw.textChar !== undefined
      ? raw.textChar
      : comparison
      ? (textIndex >= 0 && textIndex < n
          ? text[textIndex]
          : (legacyMeta.char_text ?? legacyMeta.char_t ?? legacyMeta.char ?? legacyMeta.bad_char ?? null))
      : null;

  const patternChar =
    raw.patternChar !== undefined
      ? raw.patternChar
      : comparison
      ? (patternIndex >= 0 && patternIndex < m
          ? pattern[patternIndex]
          : (legacyMeta.char_pat ?? legacyMeta.char_p ?? legacyMeta.char ?? null))
      : null;

  const algorithmMetadata: Record<string, any> =
    raw.algorithmMetadata ??
    Object.fromEntries(
      Object.entries(legacyMeta).filter(([k]) => !LEGACY_COMMON_META_KEYS.has(k))
    );

  return {
    ...raw,
    action,
    description: raw.description ?? '',
    textIndex,
    patternIndex,
    windowStart,
    windowEnd,
    comparison,
    matched,
    shiftFrom,
    shiftTo,
    matchStart,
    matchEnd,
    textChar,
    patternChar,
    algorithmMetadata,
  };
}

export function normalizeTelemetrySteps(
  steps: AlgorithmStep[],
  text = '',
  pattern = ''
): AlgorithmStep[] {
  return (steps || []).map((step) => normalizeTelemetryStep(step, text, pattern));
}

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

function isStepComparison(step: AlgorithmStep): boolean {
  return typeof step.comparison === 'boolean'
    ? step.comparison
    : COMPARISON_ACTIONS.has(step.action);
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
    if (isStepComparison(steps[i])) {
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
    if (isStepComparison(step)) {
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
 * Uses unified matchStart/matchEnd fields and shares immutable Set references across non-match steps.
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
      const start = step.matchStart ?? step.textIndex ?? step.text_index ?? 0;
      const end =
        step.matchEnd !== null && step.matchEnd !== undefined
          ? step.matchEnd
          : start + patternLength - 1;

      if (patternLength > 0) {
        for (let idx = start; idx <= end; idx++) {
          nextSet.add(idx);
        }
      }
      currentSet = nextSet;
    }
    cache[i] = currentSet;
  }

  return cache;
}
