import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { AlgorithmExecutionResult } from '../../types';
import { getComplexityMetadata, generateComplexityAnalysis } from '../../data/complexityData';
import { AnimatedNumber } from '../common/AnimatedNumber';
import { Compass, Cpu, BookOpen, BarChart3 } from 'lucide-react';

export interface ComplexityAnalyzerProps {
  executionResult?: AlgorithmExecutionResult | null;
  textLength?: number;
  patternLength?: number;
}

export const ComplexityAnalyzer: React.FC<ComplexityAnalyzerProps> = ({
  executionResult: propResult,
  textLength: propTextLength,
  patternLength: propPatternLength,
}) => {
  const store = useVisualizationStore();

  const executionResult = propResult !== undefined ? propResult : store.executionResult;
  const textLength = propTextLength !== undefined ? propTextLength : store.text.length;
  const patternLength =
    propPatternLength !== undefined ? propPatternLength : store.pattern.length;

  if (!executionResult) {
    return null;
  }

  const meta = getComplexityMetadata(executionResult.algorithm);
  const matchesCount = executionResult.matches.length;
  const analysisText = generateComplexityAnalysis({
    algorithm: executionResult.algorithm,
    textLength,
    patternLength,
    comparisons: executionResult.comparisons,
    shifts: executionResult.shifts,
    matches: matchesCount,
    collisions: executionResult.collisions,
  });

  return (
    <section
      aria-label="Complexity Analyzer"
      className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md space-y-4 animate-fadeIn"
    >
      {/* Header & Strategy */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-400" />
              <span>Complexity Analyzer</span>
            </h3>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              {meta.strategy}
            </span>
          </div>
          <p className="text-xs text-slate-400">{meta.description}</p>
        </div>

        <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 w-fit shrink-0">
          {meta.name}
        </span>
      </div>

      {/* Theoretical vs Input Size vs Observed */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Theoretical Complexity */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2.5 ui-card-hover">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>Time &amp; Space Complexity</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Best Case</span>
              <span className="text-emerald-400 font-bold">{meta.best}</span>
            </div>
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Average Case</span>
              <span className="text-sky-400 font-bold">{meta.average}</span>
            </div>
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Worst Case</span>
              <span className="text-rose-400 font-bold">{meta.worst}</span>
            </div>
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Space Complexity</span>
              <span className="text-amber-400 font-bold">{meta.space}</span>
            </div>
          </div>
        </div>

        {/* Input Size */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2.5 ui-card-hover">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Input Size</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Text Length (n)</span>
              <span className="text-white font-bold text-base">{textLength}</span>
            </div>
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Pattern Length (m)</span>
              <span className="text-white font-bold text-base">{patternLength}</span>
            </div>
          </div>
          <p className="text-[11px] font-mono text-slate-500 pt-1">
            Strategy: <span className="text-slate-300">{meta.strategy}</span>
          </p>
        </div>

        {/* Observed Statistics */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2.5 ui-card-hover">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Observed Execution</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Comparisons</span>
              <span className="text-sky-400 font-bold">
                <AnimatedNumber value={executionResult.comparisons} formatLocale />
              </span>
            </div>
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Window Shifts</span>
              <span className="text-amber-400 font-bold">
                <AnimatedNumber value={executionResult.shifts} formatLocale />
              </span>
            </div>
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Matches Found</span>
              <span className="text-rose-400 font-bold">
                <AnimatedNumber value={matchesCount} formatLocale />
              </span>
            </div>
            <div className="flex flex-col p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
              <span className="text-[11px] text-slate-500">Execution Time</span>
              <span className="text-emerald-400 font-bold">
                <AnimatedNumber value={executionResult.execution_time} decimals={4} /> ms
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Explanation */}
      <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
        <span className="font-mono uppercase tracking-wider text-indigo-400 font-semibold mr-2">
          Analysis:
        </span>
        <span>{analysisText}</span>
      </div>
    </section>
  );
};
