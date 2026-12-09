import React, { useState, useRef, useEffect } from 'react';
import {
  BenchmarkAlgorithmOption,
  BenchmarkDataRow,
  BenchmarkDatasetType,
} from '../types';
import { benchmarkService } from '../services/benchmarkService';
import { NormalizedAlgorithmKey } from '../utils/telemetry';
import {
  ALGORITHM_CHART_SERIES,
  BenchmarkChart,
  BenchmarkTable,
  TheoreticalComparison,
} from '../components/complexity';
import {
  BarChart3,
  Sliders,
  Play,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  Activity,
} from 'lucide-react';

const ALGORITHM_OPTIONS: { value: BenchmarkAlgorithmOption; label: string }[] = [
  { value: 'ALL', label: 'All Algorithms (Naive, KMP, Rabin-Karp, Boyer-Moore)' },
  { value: 'Naive', label: 'Naive String Matching' },
  { value: 'KMP', label: 'Knuth-Morris-Pratt (KMP)' },
  { value: 'Rabin-Karp', label: 'Rabin-Karp Algorithm' },
  { value: 'Boyer-Moore', label: 'Boyer-Moore Algorithm' },
];

const DATASET_OPTIONS: { value: BenchmarkDatasetType; label: string; hint: string }[] = [
  { value: 'random', label: 'Random Text', hint: 'Uniform alphanumeric characters' },
  { value: 'repeated', label: 'Repeated Characters', hint: 'All identical characters (maximal overlap & hash collisions)' },
  { value: 'worst_case', label: 'Worst Case', hint: 'A...AB pattern forcing maximum backtracking in Naive' },
  { value: 'best_case', label: 'Best Case', hint: 'Disjoint alphabet characters (early mismatch / max skips)' },
  { value: 'multi_match', label: 'Multi Match', hint: 'Periodic repeating occurrences across text' },
];

const AVAILABLE_SIZES = [100, 500, 1000, 5000, 10000];
const PATTERN_SIZE_OPTIONS = [10, 20, 50];

function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const ComplexityLab: React.FC = () => {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<BenchmarkAlgorithmOption>('ALL');
  const [datasetType, setDatasetType] = useState<BenchmarkDatasetType>('random');
  const [selectedSizes, setSelectedSizes] = useState<number[]>([100, 500, 1000, 5000]);
  const [patternSize, setPatternSize] = useState<number>(20);

  const [rows, setRows] = useState<BenchmarkDataRow[]>([]);
  const [executedDataset, setExecutedDataset] = useState<BenchmarkDatasetType>('random');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ completed: number; total: number; currentSize: number | null }>({
    completed: 0,
    total: 0,
    currentSize: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [visibleAlgorithms, setVisibleAlgorithms] = useState<Record<NormalizedAlgorithmKey, boolean>>({
    naive: true,
    kmp: true,
    rabin_karp: true,
    boyer_moore: true,
  });

  const runIdRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      runIdRef.current++;
    };
  }, []);

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) => {
      if (prev.includes(size)) {
        return prev.filter((s) => s !== size);
      }
      return [...prev, size].sort((a, b) => a - b);
    });
  };

  const toggleChartAlgorithm = (key: NormalizedAlgorithmKey) => {
    setVisibleAlgorithms((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const runBenchmarkSuite = async () => {
    setError(null);

    if (selectedSizes.length === 0) {
      setError('Select at least one input size to benchmark.');
      return;
    }

    const sortedSizes = [...selectedSizes].sort((a, b) => a - b);
    const algorithms =
      selectedAlgorithm === 'ALL'
        ? ['Naive', 'KMP', 'Rabin-Karp', 'Boyer-Moore']
        : [selectedAlgorithm];

    const requestId = ++runIdRef.current;
    setIsRunning(true);
    setRows([]);
    setExecutedDataset(datasetType);
    setProgress({ completed: 0, total: sortedSizes.length, currentSize: sortedSizes[0] });

    const collected: BenchmarkDataRow[] = [];

    try {
      for (let i = 0; i < sortedSizes.length; i++) {
        if (runIdRef.current !== requestId) return;

        const size = sortedSizes[i];
        const effectivePatternSize = Math.min(patternSize, size);
        setProgress({ completed: i, total: sortedSizes.length, currentSize: size });

        const response = await benchmarkService.runBenchmark({
          text_size: size,
          pattern_size: effectivePatternSize,
          dataset_type: datasetType,
          algorithms,
        });

        if (runIdRef.current !== requestId) return;

        const batchRows: BenchmarkDataRow[] = response.results.map((res) => ({
          ...res,
          text_size: response.text_size,
          pattern_size: response.pattern_size,
          dataset_type: response.dataset_type,
        }));

        collected.push(...batchRows);
        setRows([...collected]);
        setProgress({
          completed: i + 1,
          total: sortedSizes.length,
          currentSize: i + 1 < sortedSizes.length ? sortedSizes[i + 1] : null,
        });
      }
    } catch (err) {
      if (runIdRef.current !== requestId) return;
      setError(err instanceof Error ? err.message : 'Benchmark execution failed.');
    } finally {
      if (runIdRef.current === requestId) {
        setIsRunning(false);
      }
    }
  };

  const handleRunBenchmark = async (e: React.FormEvent) => {
    e.preventDefault();
    await runBenchmarkSuite();
  };

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    const csv = benchmarkService.toCsv(rows);
    downloadFile(`complexity-lab-${executedDataset}.csv`, csv, 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    if (rows.length === 0) return;
    const payload = JSON.stringify(
      {
        dataset_type: executedDataset,
        pattern_size: patternSize,
        rows,
      },
      null,
      2
    );
    downloadFile(`complexity-lab-${executedDataset}.json`, payload, 'application/json;charset=utf-8;');
  };

  const progressPercent =
    progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  return (
    <div className="space-y-8 py-2 animate-page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
            <Activity className="w-3.5 h-3.5" />
            <span>Empirical DAA Benchmark Suite</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-400" />
            <span>Complexity Lab</span>
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Experimentally benchmark Naive, KMP, Rabin-Karp, and Boyer-Moore across input sizes
            and distributions to validate theoretical time complexity.
          </p>
        </div>

        {rows.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono border border-slate-700 transition-colors"
            >
              <span>Export CSV</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono border border-slate-700 transition-colors"
            >
              <span>Export JSON</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>
        )}
      </div>

      {/* Configuration Card */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-5">
        <div className="border-b border-slate-800/80 pb-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <span>Experiment Configuration</span>
          </h2>
          <p className="text-xs text-slate-400">
            Select algorithm scope, input distribution, and multiple text sizes to run the benchmark suite.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex flex-wrap items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void runBenchmarkSuite()}
              disabled={isRunning}
              className="ui-btn-icon px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/30 font-mono text-[11px]"
            >
              Retry
            </button>
          </div>
        )}

        <form onSubmit={handleRunBenchmark} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Algorithm Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300" htmlFor="lab-algo">
                Algorithm Selection
              </label>
              <select
                id="lab-algo"
                value={selectedAlgorithm}
                onChange={(e) => setSelectedAlgorithm(e.target.value as BenchmarkAlgorithmOption)}
                disabled={isRunning}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm disabled:opacity-60"
              >
                {ALGORITHM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Dataset Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300" htmlFor="lab-dataset">
                Dataset Type
              </label>
              <select
                id="lab-dataset"
                value={datasetType}
                onChange={(e) => setDatasetType(e.target.value as BenchmarkDatasetType)}
                disabled={isRunning}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm disabled:opacity-60"
              >
                {DATASET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500">
                {DATASET_OPTIONS.find((d) => d.value === datasetType)?.hint}
              </p>
            </div>

            {/* Pattern Length */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300" htmlFor="lab-pattern-size">
                Pattern Length (m)
              </label>
              <select
                id="lab-pattern-size"
                value={patternSize}
                onChange={(e) => setPatternSize(Number(e.target.value))}
                disabled={isRunning}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-mono disabled:opacity-60"
              >
                {PATTERN_SIZE_OPTIONS.map((sz) => (
                  <option key={sz} value={sz}>
                    m = {sz} characters
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Multi-select Input Sizes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">Input Sizes (n)</span>
              <span className="font-mono text-slate-500">
                {selectedSizes.length} selected
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {AVAILABLE_SIZES.map((sz) => {
                const active = selectedSizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={isRunning}
                    onClick={() => toggleSize(sz)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium border transition-colors disabled:opacity-60 ${
                      active
                        ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/60'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    n = {sz.toLocaleString()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress & Run Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
            <div className="flex-1">
              {isRunning && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-indigo-300">
                    <span>
                      Running n = {progress.currentSize?.toLocaleString()} ({progress.completed} /{' '}
                      {progress.total} sizes)
                    </span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-[width] duration-200 ease-out rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isRunning}
              className="ui-btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30 shrink-0"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Running Benchmarks...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Complexity Benchmark</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Loading Skeleton (before first size returns) */}
      {isRunning && rows.length === 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-fadeIn">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-3 animate-pulse"
            >
              <div className="h-4 w-40 rounded bg-slate-800" />
              <div className="h-3 w-56 rounded bg-slate-800/70" />
              <div className="h-44 rounded-xl bg-slate-800/50" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {rows.length === 0 && !isRunning && (
        <div className="p-12 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 text-center space-y-3 animate-fadeIn">
          <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/60 text-indigo-400 flex items-center justify-center mx-auto">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-200">No benchmark history</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Configure algorithms, dataset distribution, and input sizes above, then click &ldquo;Run
            Complexity Benchmark&rdquo; to collect empirical metrics and charts.
          </p>
        </div>
      )}

      {/* Results: Charts, Table, Theoretical Comparison */}
      {rows.length > 0 && (
        <div className="space-y-6">
          {/* Chart Series Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
            <span className="text-xs font-mono text-slate-400">
              Toggle Chart Series:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {ALGORITHM_CHART_SERIES.map((series) => {
                const active = visibleAlgorithms[series.key];
                return (
                  <button
                    key={series.key}
                    type="button"
                    onClick={() => toggleChartAlgorithm(series.key)}
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-mono border transition-colors ${
                      active
                        ? 'bg-slate-800 text-white border-slate-600'
                        : 'bg-slate-950 text-slate-500 border-slate-800 opacity-60'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: series.color }}
                    />
                    <span>{series.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <BenchmarkChart
              title="Input Size vs Execution Time"
              subtitle="Backend runtime scaling across input sizes"
              metricKey="execution_time"
              unit="ms"
              rows={rows}
              visibleAlgorithms={visibleAlgorithms}
            />
            <BenchmarkChart
              title="Input Size vs Comparisons"
              subtitle="Character comparison growth across n"
              metricKey="comparisons"
              rows={rows}
              visibleAlgorithms={visibleAlgorithms}
            />
            <BenchmarkChart
              title="Input Size vs Shifts"
              subtitle="Window shift count growth across n"
              metricKey="shifts"
              rows={rows}
              visibleAlgorithms={visibleAlgorithms}
            />
          </div>

          {/* Theoretical vs Observed Comparison */}
          <TheoreticalComparison rows={rows} datasetType={executedDataset} />

          {/* Benchmark Table */}
          <BenchmarkTable rows={rows} />
        </div>
      )}
    </div>
  );
};

export default ComplexityLab;
