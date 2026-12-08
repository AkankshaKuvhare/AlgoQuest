import {
  AlgorithmExecutionResult,
  BattleAlgorithmKey,
  BattleResultsMap,
  BattleWinner,
} from '../types';
import { getComplexityMetadata } from '../data/complexityData';
import { normalizeAlgorithmKey, NormalizedAlgorithmKey } from './telemetry';

export interface BattleSummaryData {
  winnerName: string;
  winnerKey: BattleAlgorithmKey;
  executionTime: number;
  comparisons: number;
  shifts: number;
  matchesFound: number;
  totalSteps: number;
}

export interface BattleComparisonRow {
  key: BattleAlgorithmKey;
  algorithm: string;
  isWinner: boolean;
  executionTime: number;
  comparisons: number;
  shifts: number;
  matches: number;
  comparisonsDelta: number;
  shiftsDelta: number;
  timeDeltaMs: number;
}

export interface BattleTheoreticalRow {
  key: BattleAlgorithmKey;
  algorithm: string;
  strategy: string;
  theoreticalComplexity: string;
  observedBehavior: string;
  isWinner: boolean;
}

export interface AlgorithmRecommendation {
  key: BattleAlgorithmKey;
  title: string;
  useCases: string[];
  isWinner: boolean;
}

export interface BattleInsightsData {
  summary: BattleSummaryData;
  winnerExplanation: string;
  comparisonRows: BattleComparisonRow[];
  theoreticalRows: BattleTheoreticalRow[];
  recommendations: AlgorithmRecommendation[];
}

const BATTLE_ORDER: readonly BattleAlgorithmKey[] = [
  'naive',
  'kmp',
  'rabin_karp',
  'boyer_moore',
];

export const ALGORITHM_RECOMMENDATIONS: Record<
  NormalizedAlgorithmKey,
  { title: string; useCases: string[] }
> = {
  naive: {
    title: 'Use Naive',
    useCases: ['Small inputs', 'Educational purposes & baseline checks'],
  },
  kmp: {
    title: 'Use KMP',
    useCases: ['Repeated prefixes', 'Large text with O(n+m) guarantee'],
  },
  boyer_moore: {
    title: 'Use Boyer-Moore',
    useCases: ['Long texts', 'Large alphabets (e.g. natural language)'],
  },
  rabin_karp: {
    title: 'Use Rabin-Karp',
    useCases: ['Multiple pattern verification', 'Hash-based searching'],
  },
};

export function generateWinnerExplanation(
  winnerResult: AlgorithmExecutionResult,
  allResults: AlgorithmExecutionResult[],
  textLength: number,
  patternLength: number
): string {
  const key = normalizeAlgorithmKey(winnerResult.algorithm) ?? 'naive';
  const maxComparisons = allResults.reduce(
    (max, r) => Math.max(max, r.comparisons),
    winnerResult.comparisons
  );
  const comparisonsSaved = maxComparisons - winnerResult.comparisons;
  const savedClause =
    comparisonsSaved > 0
      ? ` saving up to ${comparisonsSaved} character comparison(s) compared to the highest-comparison contender`
      : '';

  const statsSuffix = `(n=${textLength}, m=${patternLength}, ${winnerResult.comparisons} comparisons, ${winnerResult.shifts} shifts, ${winnerResult.matches.length} match(es) in ${winnerResult.execution_time.toFixed(4)} ms)`;

  switch (key) {
    case 'kmp':
      return `The prefix table (LPS) avoided redundant comparisons, reducing total character checks${savedClause} ${statsSuffix}.`;
    case 'boyer_moore':
      return `The Bad Character heuristic skipped multiple alignments via right-to-left scanning, reducing work${savedClause} ${statsSuffix}.`;
    case 'rabin_karp':
      return `Rolling hashes filtered candidate windows in O(1) before character verification${savedClause} ${statsSuffix}.`;
    case 'naive':
      return `Every alignment was examined sequentially without preprocessing overhead, which proved fastest on this input ${statsSuffix}.`;
  }
}

export function buildBattleComparisonRows(
  results: BattleResultsMap,
  winnerKey: BattleAlgorithmKey,
  winnerResult: AlgorithmExecutionResult
): BattleComparisonRow[] {
  const rows: BattleComparisonRow[] = [];

  for (const key of BATTLE_ORDER) {
    const res = results[key];
    if (!res) continue;

    rows.push({
      key,
      algorithm: res.algorithm,
      isWinner: key === winnerKey,
      executionTime: res.execution_time,
      comparisons: res.comparisons,
      shifts: res.shifts,
      matches: res.matches.length,
      comparisonsDelta: res.comparisons - winnerResult.comparisons,
      shiftsDelta: res.shifts - winnerResult.shifts,
      timeDeltaMs: res.execution_time - winnerResult.execution_time,
    });
  }

  return rows;
}

export function buildObservedVsTheoretical(
  results: BattleResultsMap,
  winnerKey: BattleAlgorithmKey,
  textLength: number,
  patternLength: number
): BattleTheoreticalRow[] {
  const rows: BattleTheoreticalRow[] = [];

  for (const key of BATTLE_ORDER) {
    const res = results[key];
    if (!res) continue;

    const meta = getComplexityMetadata(res.algorithm);
    const algoKey = normalizeAlgorithmKey(res.algorithm) ?? 'naive';
    const compsPerChar = textLength > 0 ? res.comparisons / textLength : 0;
    const shiftsPerChar = textLength > 0 ? res.shifts / textLength : 0;

    let theoreticalComplexity = `${meta.average} avg (${meta.worst} worst)`;
    if (algoKey === 'boyer_moore') {
      theoreticalComplexity = `${meta.average} (${meta.best} best)`;
    }

    let observedBehavior = '';
    if (patternLength === 0 || patternLength > textLength) {
      observedBehavior = 'Boundary early exit (0 comparisons, 0 shifts)';
    } else if (algoKey === 'naive') {
      if (compsPerChar <= 1.25) {
        observedBehavior = `Early mismatches (${compsPerChar.toFixed(2)} comps/char)`;
      } else if (compsPerChar >= Math.max(2, patternLength * 0.4)) {
        observedBehavior = `Repeated prefix backtracking (${compsPerChar.toFixed(2)} comps/char)`;
      } else {
        observedBehavior = `Sequential scan (${compsPerChar.toFixed(2)} comps/char)`;
      }
    } else if (algoKey === 'kmp') {
      observedBehavior = `Nearly linear (${compsPerChar.toFixed(2)} comps/char, ${res.shifts} shifts)`;
    } else if (algoKey === 'rabin_karp') {
      if (res.comparisons === 0) {
        observedBehavior = `Hash filtering only (0 char checks across ${res.shifts} windows)`;
      } else if (compsPerChar <= 1.5) {
        observedBehavior = `Rolling hash filtered (${compsPerChar.toFixed(2)} comps/char)`;
      } else {
        observedBehavior = `Frequent verifications (${compsPerChar.toFixed(2)} comps/char)`;
      }
    } else {
      if (shiftsPerChar < 0.7 && compsPerChar < 0.8) {
        observedBehavior = `Large window skips (${compsPerChar.toFixed(2)} comps/char, ${shiftsPerChar.toFixed(2)} shifts/char)`;
      } else if (compsPerChar >= Math.max(2, patternLength * 0.4)) {
        observedBehavior = `Frequent partial matches (${compsPerChar.toFixed(2)} comps/char)`;
      } else {
        observedBehavior = `Right-to-left skips (${compsPerChar.toFixed(2)} comps/char)`;
      }
    }

    rows.push({
      key,
      algorithm: res.algorithm,
      strategy: meta.strategy,
      theoreticalComplexity,
      observedBehavior,
      isWinner: key === winnerKey,
    });
  }

  return rows;
}

export function getAlgorithmRecommendations(
  winnerKey: BattleAlgorithmKey
): AlgorithmRecommendation[] {
  return BATTLE_ORDER.map((key) => ({
    key,
    title: ALGORITHM_RECOMMENDATIONS[key].title,
    useCases: ALGORITHM_RECOMMENDATIONS[key].useCases,
    isWinner: key === winnerKey,
  }));
}

export function buildBattleInsightsData(
  results: BattleResultsMap,
  winner: BattleWinner,
  textLength: number,
  patternLength: number
): BattleInsightsData | null {
  const winnerResult = results[winner.key];
  if (!winnerResult) return null;

  const presentResults = BATTLE_ORDER.map((k) => results[k]).filter(
    (r): r is AlgorithmExecutionResult => Boolean(r)
  );

  return {
    summary: {
      winnerName: winnerResult.algorithm,
      winnerKey: winner.key,
      executionTime: winnerResult.execution_time,
      comparisons: winnerResult.comparisons,
      shifts: winnerResult.shifts,
      matchesFound: winnerResult.matches.length,
      totalSteps: winnerResult.steps.length,
    },
    winnerExplanation: generateWinnerExplanation(
      winnerResult,
      presentResults,
      textLength,
      patternLength
    ),
    comparisonRows: buildBattleComparisonRows(results, winner.key, winnerResult),
    theoreticalRows: buildObservedVsTheoretical(
      results,
      winner.key,
      textLength,
      patternLength
    ),
    recommendations: getAlgorithmRecommendations(winner.key),
  };
}
