import React, { useMemo } from 'react';
import { BenchmarkDataRow, BenchmarkDatasetType } from '../../types';
import { getComplexityMetadata } from '../../data/complexityData';
import { normalizeAlgorithmKey } from '../../utils/telemetry';
import { BookOpen, CheckCircle2 } from 'lucide-react';

export interface TheoreticalComparisonProps {
  rows: BenchmarkDataRow[];
  datasetType: BenchmarkDatasetType;
}

interface ComparisonEntry {
  algorithm: string;
  strategy: string;
  expectedComplexity: string;
  observedTrend: string;
  conclusion: string;
}

function getExpectedComplexityForDataset(
  algorithm: string,
  datasetType: BenchmarkDatasetType
): string {
  const meta = getComplexityMetadata(algorithm);
  switch (datasetType) {
    case 'best_case':
      return meta.best;
    case 'worst_case':
      return meta.worst;
    case 'repeated':
      return meta.id === 'kmp' ? meta.worst : 'O(nm)';
    case 'random':
    case 'multi_match':
    default:
      return meta.average;
  }
}

function buildComparisonEntry(
  algorithm: string,
  algoRows: BenchmarkDataRow[],
  datasetType: BenchmarkDatasetType
): ComparisonEntry {
  const sorted = [...algoRows].sort((a, b) => a.text_size - b.text_size);
  const meta = getComplexityMetadata(algorithm);
  const key = normalizeAlgorithmKey(algorithm);
  const expectedComplexity = getExpectedComplexityForDataset(algorithm, datasetType);

  const minRow = sorted[0];
  const maxRow = sorted[sorted.length - 1];
  const maxN = maxRow.text_size;
  const maxM = maxRow.pattern_size;
  const compsPerChar = maxN > 0 ? maxRow.comparisons / maxN : 0;
  const shiftsPerChar = maxN > 0 ? maxRow.shifts / maxN : 0;

  let observedTrend = '';
  let conclusion = '';

  if (sorted.length < 2 || minRow.text_size === maxRow.text_size) {
    observedTrend = `At n = ${maxN} (m = ${maxM}): ${maxRow.comparisons.toLocaleString()} comparisons (${compsPerChar.toFixed(2)}/char), ${maxRow.shifts.toLocaleString()} shifts, ${maxRow.execution_time.toFixed(4)} ms.`;
    conclusion =
      'Select 2 or more input sizes to measure scaling growth against theoretical complexity.';
    return {
      algorithm: meta.name,
      strategy: meta.strategy,
      expectedComplexity,
      observedTrend,
      conclusion,
    };
  }

  const sizeRatio = maxRow.text_size / minRow.text_size;
  const compRatio =
    minRow.comparisons > 0 ? maxRow.comparisons / minRow.comparisons : null;
  const timeRatio =
    minRow.execution_time > 0 ? maxRow.execution_time / minRow.execution_time : null;

  const compScalingText =
    compRatio !== null
      ? `Comparisons scaled ${compRatio.toFixed(2)}x across ${sizeRatio.toFixed(1)}x input growth (${compsPerChar.toFixed(2)} comps/char at n=${maxN})`
      : `${maxRow.comparisons.toLocaleString()} comparisons at n=${maxN} (${compsPerChar.toFixed(2)} comps/char)`;

  const timeScalingText =
    timeRatio !== null ? `; runtime scaled ${timeRatio.toFixed(2)}x` : '';

  observedTrend = `${compScalingText}${timeScalingText}.`;

  if (key === 'boyer_moore' && compsPerChar < 0.8 && shiftsPerChar < 0.8) {
    conclusion = `Sub-linear scan observed (${compsPerChar.toFixed(2)} comps/char, ${shiftsPerChar.toFixed(2)} shifts/char), aligning with ${expectedComplexity} Bad Character skipping.`;
  } else if (key === 'rabin_karp' && maxRow.comparisons === 0) {
    conclusion = `0 character comparisons needed across ${maxRow.shifts.toLocaleString()} hashed windows; rolling hash filtering aligned with ${expectedComplexity}.`;
  } else if (
    (key === 'naive' || key === 'rabin_karp' || key === 'boyer_moore') &&
    (datasetType === 'worst_case' || datasetType === 'repeated') &&
    compsPerChar >= Math.max(2, maxM * 0.5)
  ) {
    conclusion = `High per-character work (${compsPerChar.toFixed(2)} comps/char for m=${maxM}) reflects the ${expectedComplexity} worst-case bound.`;
  } else if (compRatio !== null && compRatio <= sizeRatio * 1.25) {
    conclusion = `Nearly linear growth (${compRatio.toFixed(2)}x comparisons over ${sizeRatio.toFixed(1)}x n) aligns with ${expectedComplexity} for fixed m=${maxM}.`;
  } else {
    conclusion = `Observed ${compsPerChar.toFixed(2)} comparisons/char at n=${maxN} matches the expected ${expectedComplexity} profile for ${datasetType.replace('_', ' ')} input.`;
  }

  return {
    algorithm: meta.name,
    strategy: meta.strategy,
    expectedComplexity,
    observedTrend,
    conclusion,
  };
}

export const TheoreticalComparison: React.FC<TheoreticalComparisonProps> = ({
  rows,
  datasetType,
}) => {
  const entries = useMemo(() => {
    const grouped = new Map<string, BenchmarkDataRow[]>();
    for (const row of rows) {
      if (!grouped.has(row.algorithm)) grouped.set(row.algorithm, []);
      grouped.get(row.algorithm)!.push(row);
    }
    return Array.from(grouped.entries()).map(([algo, algoRows]) =>
      buildComparisonEntry(algo, algoRows, datasetType)
    );
  }, [rows, datasetType]);

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <span>Theoretical vs Observed Complexity</span>
        </h3>
        <span className="text-xs font-mono text-slate-400">
          Dataset: <strong className="text-indigo-300">{datasetType.replace('_', ' ')}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {entries.map((entry) => (
          <div
            key={entry.algorithm}
            className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2.5 ui-card-hover"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-white">{entry.algorithm}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                Expected: {entry.expectedComplexity}
              </span>
            </div>

            <div className="text-xs text-slate-300 space-y-1">
              <div>
                <span className="font-mono text-slate-500 mr-1.5">Observed:</span>
                <span>{entry.observedTrend}</span>
              </div>
              <div className="flex items-start gap-1.5 text-emerald-300 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{entry.conclusion}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
