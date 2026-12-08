import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { Info, Code2 } from 'lucide-react';

export const StepInfoPanel: React.FC = () => {
  const { currentStep, steps, currentStepIndex } = useVisualizationStore();

  if (!currentStep) {
    return (
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md flex items-center justify-center text-slate-500 text-sm h-36">
        Step info will appear here during execution.
      </div>
    );
  }

  const algoMeta = currentStep.algorithmMetadata ?? {};
  const hasMetadata = Object.keys(algoMeta).length > 0;

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md flex flex-col justify-between space-y-3">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-indigo-400" />
          Step Telemetry
        </span>

        <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
          Step {currentStepIndex + 1} of {steps.length}
        </span>
      </div>

      {/* Index Metrics */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-500">Text Index (i):</span>
          <span className="text-sky-400 font-bold">{currentStep.textIndex}</span>
        </div>
        <div className="p-2 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-500">Pattern Index (j):</span>
          <span className="text-amber-400 font-bold">{currentStep.patternIndex}</span>
        </div>
      </div>

      {/* Description */}
      <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60 font-mono">
        {currentStep.description}
      </div>

      {/* Algorithm-specific Metadata details */}
      {hasMetadata && (
        <div className="pt-2 border-t border-slate-800/60 flex items-center gap-1.5 text-[11px] text-slate-400 font-mono overflow-x-auto">
          <Code2 className="w-3 h-3 text-indigo-400 shrink-0" />
          <span className="text-slate-500 shrink-0">Meta:</span>
          <div className="flex items-center gap-2">
            {Object.entries(algoMeta).map(([key, val]) => (
              <span key={key} className="bg-slate-800/80 px-1.5 py-0.5 rounded text-slate-300">
                <span className="text-slate-500">{key}:</span> {String(val)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
