import React, { useMemo } from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { Cpu, Clock, BarChart3, Shuffle, Target, Layers } from 'lucide-react';

export const MetricsPanel: React.FC = () => {
  const { executionResult, steps, currentStepIndex } = useVisualizationStore();

  // Compute live metrics up to current step
  const liveMetrics = useMemo(() => {
    if (!executionResult || steps.length === 0) {
      return {
        comparisons: 0,
        shifts: 0,
        matchesFound: 0,
      };
    }

    let comps = 0;
    let shfs = 0;
    const matchesFoundSet = new Set<number>();

    for (let idx = 0; idx <= currentStepIndex && idx < steps.length; idx++) {
      const step = steps[idx];
      if (step.comparison_result !== null) {
        comps++;
      }
      if (
        step.action.includes('shift') ||
        step.action === 'advance_text' ||
        step.action === 'lps_shift' ||
        step.action === 'align_window'
      ) {
        shfs++;
      }
      if (step.action === 'match_found' && step.metadata?.match_index !== undefined) {
        matchesFoundSet.add(step.metadata.match_index);
      }
    }

    return {
      comparisons: comps,
      shifts: shfs,
      matchesFound: matchesFoundSet.size,
    };
  }, [executionResult, steps, currentStepIndex]);

  if (!executionResult) {
    return (
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-slate-500 text-sm">
        Telemetry metrics will update live once an algorithm runs.
      </div>
    );
  }

  const totalSteps = steps.length;
  const currentStepNum = totalSteps > 0 ? currentStepIndex + 1 : 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {/* Algorithm Name */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Cpu className="w-3.5 h-3.5 text-indigo-400" />
          <span>Algorithm</span>
        </div>
        <div className="text-sm font-bold text-white truncate" title={executionResult.algorithm}>
          {executionResult.algorithm}
        </div>
      </div>

      {/* Execution Time */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Clock className="w-3.5 h-3.5 text-emerald-400" />
          <span>Backend Time</span>
        </div>
        <div className="text-base font-bold text-emerald-400 font-mono">
          {executionResult.execution_time.toFixed(4)}{' '}
          <span className="text-xs text-slate-500">ms</span>
        </div>
      </div>

      {/* Comparisons */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
          <span>Comparisons</span>
        </div>
        <div className="text-base font-bold text-sky-400 font-mono">
          {liveMetrics.comparisons}{' '}
          <span className="text-xs text-slate-500">/ {executionResult.comparisons}</span>
        </div>
      </div>

      {/* Shifts */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Shuffle className="w-3.5 h-3.5 text-amber-400" />
          <span>Window Shifts</span>
        </div>
        <div className="text-base font-bold text-amber-400 font-mono">
          {liveMetrics.shifts}{' '}
          <span className="text-xs text-slate-500">/ {executionResult.shifts}</span>
        </div>
      </div>

      {/* Matches Found */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Target className="w-3.5 h-3.5 text-rose-400" />
          <span>Matches Found</span>
        </div>
        <div className="text-base font-bold text-rose-400 font-mono">
          {liveMetrics.matchesFound}{' '}
          <span className="text-xs text-slate-500">/ {executionResult.matches.length}</span>
        </div>
      </div>

      {/* Step Progress */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Layers className="w-3.5 h-3.5 text-indigo-400" />
          <span>Progress</span>
        </div>
        <div className="text-base font-bold text-indigo-400 font-mono">
          {currentStepNum}{' '}
          <span className="text-xs text-slate-500">/ {totalSteps}</span>
        </div>
      </div>
    </div>
  );
};
