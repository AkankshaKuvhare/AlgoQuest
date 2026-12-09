import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';

export const PatternViewer: React.FC = () => {
  const { pattern, currentStep, executionResult } = useVisualizationStore();

  if (!pattern) {
    return null;
  }

  const currentPatternIdx = currentStep ? currentStep.patternIndex : 0;
  const lpsArray = executionResult?.lps;
  const badCharTable = executionResult?.bad_char_table;

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Pattern Substring
          </span>
          <span className="text-xs font-mono text-slate-500">
            ({pattern.length} characters)
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>Active Pointer:</span>
          <span className="text-amber-400 font-bold">
            j = {currentPatternIdx < pattern.length ? currentPatternIdx : '-'}
          </span>
        </div>
      </div>

      {/* Pattern Character Grid */}
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max py-2">
          {pattern.split('').map((char, idx) => {
            const isCurrentPatternIdx = idx === currentPatternIdx;
            let colorClasses = 'text-slate-300 bg-slate-900/60 border-slate-800';

            if (isCurrentPatternIdx) {
              if (currentStep?.matched === true) {
                colorClasses = 'text-emerald-300 bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-500 shadow-lg shadow-emerald-500/20 scale-[1.04]';
              } else if (currentStep?.matched === false) {
                colorClasses = 'text-rose-300 bg-rose-950/80 border-rose-500 ring-2 ring-rose-500 shadow-lg shadow-rose-500/20 scale-[1.04]';
              } else {
                colorClasses = 'text-amber-300 bg-amber-950/80 border-amber-500 ring-2 ring-amber-500 shadow-lg shadow-amber-500/20 scale-[1.04]';
              }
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

                {/* Pattern Index */}
                <span className="text-[10px] font-mono text-slate-500">
                  {idx}
                </span>

                {/* Algorithm-Specific Data Badges (LPS or Bad Char) */}
                {lpsArray && lpsArray[idx] !== undefined && (
                  <span
                    className={`text-[9px] font-mono px-1 py-0.5 rounded ${
                      isCurrentPatternIdx
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800/70 text-slate-400'
                    }`}
                    title={`LPS[${idx}] = ${lpsArray[idx]}`}
                  >
                    π={lpsArray[idx]}
                  </span>
                )}

                {badCharTable && badCharTable[char] !== undefined && (
                  <span
                    className="text-[9px] font-mono px-1 py-0.5 rounded bg-indigo-950/50 text-indigo-300 border border-indigo-800/40"
                    title={`Last index in pattern = ${badCharTable[char]}`}
                  >
                    R={badCharTable[char]}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
