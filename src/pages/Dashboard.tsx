import React, { useState } from 'react';
import { useHealthCheck } from '../hooks/useHealthCheck';
import {
  VisualizationProvider,
  useVisualizationStore,
} from '../store/visualizationStore';
import { AlgorithmArena } from '../components/visualizer/AlgorithmArena';
import {
  Server,
  RefreshCw,
  Play,
  Swords,
  Sparkles,
  Sliders,
  AlertCircle,
} from 'lucide-react';

const ALGORITHM_OPTIONS = [
  { id: 'KMP', label: 'Knuth-Morris-Pratt (KMP)' },
  { id: 'Naive', label: 'Naive String Matching' },
  { id: 'Rabin-Karp', label: 'Rabin-Karp Algorithm' },
  { id: 'Boyer-Moore', label: 'Boyer-Moore Algorithm' },
];

const PlaygroundControls: React.FC = () => {
  const { runAndLoad, isLoading, error } = useVisualizationStore();

  const [textInput, setTextInput] = useState('ABABDABACDABABCABAB');
  const [patternInput, setPatternInput] = useState('ABABCABAB');
  const [selectedAlgo, setSelectedAlgo] = useState('KMP');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedText = textInput.trim();
    const trimmedPattern = patternInput.trim();

    if (!trimmedText) {
      setValidationError('Please enter target text to search within.');
      return;
    }

    if (!trimmedPattern) {
      setValidationError('Please enter a pattern to search for.');
      return;
    }

    await runAndLoad(trimmedText, trimmedPattern, selectedAlgo);
  };

  const handleLoadSample = (sampleText: string, samplePattern: string, algo: string) => {
    setTextInput(sampleText);
    setPatternInput(samplePattern);
    setSelectedAlgo(algo);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Form Card */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              Algorithm Playground
            </h2>
            <p className="text-xs text-slate-400">
              Configure string inputs and select an algorithm engine to launch the step-by-step visualizer.
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-mono hidden md:inline">Presets:</span>
            <button
              type="button"
              onClick={() =>
                handleLoadSample(
                  'ABABDABACDABABCABAB',
                  'ABABCABAB',
                  'KMP'
                )
              }
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
            >
              Classic KMP
            </button>
            <button
              type="button"
              onClick={() =>
                handleLoadSample(
                  'AABAACAADAABAABA',
                  'AABA',
                  'Naive'
                )
              }
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
            >
              Multi-Match
            </button>
            <button
              type="button"
              onClick={() =>
                handleLoadSample(
                  'FINDINAHAYSTACKNEEDLEIN',
                  'NEEDLE',
                  'Boyer-Moore'
                )
              }
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
            >
              Boyer Jump
            </button>
          </div>
        </div>

        {(validationError || error) && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError || error}</span>
          </div>
        )}

        <form onSubmit={handleRun} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Target Text Input */}
            <div className="lg:col-span-6 space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                <span>Target Text (T)</span>
                <span className="text-slate-500 font-mono text-[11px]">
                  {textInput.length} chars
                </span>
              </label>
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Enter string text to search within..."
                rows={2}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-mono resize-none"
              />
            </div>

            {/* Pattern Input */}
            <div className="lg:col-span-3 space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                <span>Pattern (P)</span>
                <span className="text-slate-500 font-mono text-[11px]">
                  {patternInput.length} chars
                </span>
              </label>
              <input
                type="text"
                value={patternInput}
                onChange={(e) => setPatternInput(e.target.value)}
                placeholder="Pattern substring..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-mono"
              />
            </div>

            {/* Algorithm Dropdown */}
            <div className="lg:col-span-3 space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Algorithm Engine
              </label>
              <select
                value={selectedAlgo}
                onChange={(e) => setSelectedAlgo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm"
              >
                {ALGORITHM_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="ui-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Computing Execution Steps...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Algorithm</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Interactive Visualizer Arena */}
      <AlgorithmArena />
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const { status, loading, error, refetch } = useHealthCheck();

  return (
    <VisualizationProvider>
      <div className="space-y-8 py-2 animate-page-enter">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Swords className="w-8 h-8 text-indigo-400" />
              Algorithm Arena &amp; Playground
            </h1>
            <p className="text-sm text-slate-400">
              Interactive visualization engine for stepping through classical string matching algorithms.
            </p>
          </div>

          {/* Backend System Status Banner */}
          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl shadow-sm">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-400" />
              <span className="text-xs text-slate-400">FastAPI Backend:</span>
            </div>

            {loading ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-400">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Checking...
              </span>
            ) : error ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                Disconnected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Online: {status}
              </span>
            )}

            <button
              onClick={() => refetch()}
              title="Refresh status"
              aria-label="Refresh backend status"
              className="ui-btn-icon p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 ml-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Algorithm Playground and Visualization Engine */}
        <PlaygroundControls />

        {/* Algorithm Overview Info */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="font-semibold text-white text-base">Visualization Engine Capabilities</h3>
            </div>
            <p className="text-sm text-slate-400 max-w-3xl">
              Supports step-forward, step-backward, variable playback speeds (0.25x to 8x), timeline dragging,
              dynamic character-by-character color highlights (unvisited, text pointer, pattern window, match, mismatch),
              and live telemetry calculations.
            </p>
          </div>
        </div>
      </div>
    </VisualizationProvider>
  );
};
