import React from 'react';
import { AlgorithmVisualAid } from '../../data/algorithmTheory';
import { Layers, ArrowRight } from 'lucide-react';

export interface VisualAidCardProps {
  visualAid: AlgorithmVisualAid;
}

export const VisualAidCard: React.FC<VisualAidCardProps> = ({ visualAid }) => {
  return (
    <div className="p-5 rounded-2xl bg-slate-950/70 border border-indigo-500/20 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">{visualAid.title}</h4>
            <p className="text-xs text-slate-400">{visualAid.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Static Flow Diagram */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
        {visualAid.flowSteps.map((step, idx) => (
          <React.Fragment key={step.label}>
            <div className="flex-1 p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-xs font-semibold text-indigo-300 font-mono">
                {idx + 1}. {step.label}
              </div>
              <div className="text-xs text-slate-400">{step.detail}</div>
            </div>
            {idx < visualAid.flowSteps.length - 1 && (
              <ArrowRight className="w-4 h-4 text-indigo-400 shrink-0 self-center rotate-90 md:rotate-0" />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto">
        {visualAid.exampleSnippet}
      </div>
    </div>
  );
};
