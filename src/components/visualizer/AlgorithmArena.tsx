import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { TextViewer } from './TextViewer';
import { PatternViewer } from './PatternViewer';
import { ComparisonPanel } from './ComparisonPanel';
import { StepInfoPanel } from './StepInfoPanel';
import { MetricsPanel } from './MetricsPanel';
import { ComplexityAnalyzer } from './ComplexityAnalyzer';
import { PlaybackController } from './PlaybackController';
import { AlgorithmCoach } from '../explanations';
import { Swords, Sparkles } from 'lucide-react';

export const AlgorithmArena: React.FC = () => {
  const { executionResult, isLoading } = useVisualizationStore();

  if (isLoading) {
    return (
      <div className="space-y-4 animate-fadeIn">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto">
            <Sparkles className="w-5 h-5 animate-spin" />
          </div>
          <h3 className="text-base font-bold text-white">Running Algorithm Telemetry...</h3>
          <p className="text-xs text-slate-400">
            The backend engine is computing step-by-step pointers, LPS tables, and hash signatures.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-2 animate-pulse"
            >
              <div className="h-3 w-16 rounded bg-slate-800" />
              <div className="h-5 w-24 rounded bg-slate-800/80" />
            </div>
          ))}
        </div>
        <div className="h-28 rounded-2xl bg-slate-900/70 border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!executionResult) {
    return (
      <div className="p-12 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 text-center space-y-3 animate-fadeIn">
        <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/60 text-indigo-400 flex items-center justify-center mx-auto">
          <Swords className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-200">
          No visualization yet
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Choose an algorithm, enter target text and pattern above, and click &ldquo;Run Algorithm&rdquo;
          to launch the interactive step-by-step playback engine.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 1. Live Telemetry Metrics */}
      <MetricsPanel />

      {/* 1b. Theoretical vs Observed Complexity Analyzer */}
      <ComplexityAnalyzer />

      {/* 2. Character Grid Viewers (Text & Pattern) */}
      <div className="space-y-4">
        <TextViewer />
        <PatternViewer />
      </div>

      {/* 3. Real-time Analysis (Comparison & Step Info) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ComparisonPanel />
        <StepInfoPanel />
      </div>

      {/* 4. Interactive Timeline & Playback Controller */}
      <PlaybackController />

      {/* 5. Educational Explanation Mode (Algorithm Coach) */}
      <AlgorithmCoach />
    </div>
  );
};
