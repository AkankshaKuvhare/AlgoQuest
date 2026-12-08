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
      <div className="p-12 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto animate-spin">
          <Sparkles className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-white">Running Algorithm Telemetry...</h3>
        <p className="text-sm text-slate-400">
          The backend engine is computing step-by-step pointers, LPS tables, and hash signatures.
        </p>
      </div>
    );
  }

  if (!executionResult) {
    return (
      <div className="p-12 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 text-center space-y-3">
        <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
          <Swords className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-300">
          Arena Visualizer Ready
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Choose an algorithm, enter text and pattern, and click &ldquo;Run Algorithm&rdquo; to launch
          the interactive playback engine.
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
