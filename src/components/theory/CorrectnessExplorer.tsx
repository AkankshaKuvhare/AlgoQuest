import React from 'react';
import { AlgorithmCorrectness } from '../../data/algorithmTheory';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';

export interface CorrectnessExplorerProps {
  algorithmName: string;
  correctness: AlgorithmCorrectness;
}

export const CorrectnessExplorer: React.FC<CorrectnessExplorerProps> = ({
  algorithmName,
  correctness,
}) => {
  return (
    <div className="p-5 rounded-2xl bg-slate-950/70 border border-emerald-500/20 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">Correctness Explorer</h4>
          <p className="text-[11px] font-mono text-emerald-400/90">
            Why {algorithmName} is guaranteed to find every match
          </p>
        </div>
      </div>

      <p className="text-sm font-medium text-emerald-200 leading-relaxed bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-3">
        {correctness.summary}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <span className="font-mono uppercase tracking-wider text-indigo-400 text-[11px] font-semibold">
            Loop Invariant
          </span>
          <p className="text-slate-300 leading-relaxed">{correctness.invariant}</p>
        </div>
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
          <span className="font-mono uppercase tracking-wider text-emerald-400 text-[11px] font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Why Shifts Are Safe
          </span>
          <p className="text-slate-300 leading-relaxed">{correctness.whySafe}</p>
        </div>
      </div>
    </div>
  );
};
