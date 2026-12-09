import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';

const EMPTY_MATCH_SET: ReadonlySet<number> = new Set();

export const TextViewer: React.FC = () => {
  const { text, pattern, currentStep, cumulativeMatches, currentStepIndex } = useVisualizationStore();

  const patternLength = pattern.length;

  // O(1) lookup of cumulative confirmed match indices generated once when execution data loaded
  const confirmedMatchIndices =
    currentStep && currentStepIndex >= 0 && currentStepIndex < cumulativeMatches.length
      ? cumulativeMatches[currentStepIndex]
      : EMPTY_MATCH_SET;

  if (!text) {
    return (
      <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-slate-500 text-sm">
        No text loaded. Run an algorithm from the playground above.
      </div>
    );
  }

  // Unified alignment window directly from telemetry schema
  const windowStart =
    currentStep?.windowStart !== null && currentStep?.windowStart !== undefined
      ? currentStep.windowStart
      : currentStep
      ? currentStep.textIndex - currentStep.patternIndex
      : 0;
  const windowEnd =
    currentStep?.windowEnd !== null && currentStep?.windowEnd !== undefined
      ? currentStep.windowEnd
      : windowStart + patternLength - 1;

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Target Text
          </span>
          <span className="text-xs font-mono text-slate-500">
            ({text.length} characters)
          </span>
        </div>

        {/* Legend */}
        <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-slate-700"></span>
            Unvisited
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-sky-500"></span>
            Text Pointer
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-amber-400"></span>
            Pattern Window
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span>
            Match
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-rose-500"></span>
            Mismatch
          </span>
        </div>
      </div>

      {/* Character Grid */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max py-2">
          {text.split('').map((char, idx) => {
            let colorClasses = 'text-slate-400 bg-slate-900/60 border-slate-800'; // Default Gray / Unvisited

            const isCurrentTextIdx = currentStep?.textIndex === idx;
            const isInActiveWindow =
              patternLength > 0 && idx >= windowStart && idx <= windowEnd;
            const isMatchFoundAtIdx = confirmedMatchIndices.has(idx);

            if (isCurrentTextIdx) {
              if (currentStep?.matched === true) {
                // Green: Successful comparison
                colorClasses = 'text-emerald-300 bg-emerald-950/80 border-emerald-500 shadow-lg shadow-emerald-500/20 ring-2 ring-emerald-500 scale-[1.04]';
              } else if (currentStep?.matched === false) {
                // Red: Mismatch
                colorClasses = 'text-rose-300 bg-rose-950/80 border-rose-500 shadow-lg shadow-rose-500/20 ring-2 ring-rose-500 scale-[1.04]';
              } else {
                // Blue: Current text index
                colorClasses = 'text-sky-300 bg-sky-950/80 border-sky-500 shadow-lg shadow-sky-500/20 ring-2 ring-sky-500 scale-[1.04]';
              }
            } else if (isInActiveWindow) {
              // Yellow: Current pattern window alignment
              colorClasses = 'text-amber-300 bg-amber-950/30 border-amber-500/60 ring-1 ring-amber-500/40';
            } else if (isMatchFoundAtIdx) {
              colorClasses = 'text-emerald-400 bg-emerald-950/40 border-emerald-600/60';
            } else if (currentStep && idx < currentStep.textIndex) {
              colorClasses = 'text-slate-500 bg-slate-900/40 border-slate-800/60';
            }

            return (
              <div
                key={idx}
                className="flex flex-col items-center gap-1 group transition-all duration-200 ease-out motion-reduce:transition-none"
              >
                <div
                  className={`w-9 h-11 flex items-center justify-center font-mono font-bold text-base rounded-lg border transition-all duration-200 ease-out motion-reduce:transition-none ${colorClasses}`}
                >
                  {char === ' ' ? '␣' : char}
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  {idx}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
