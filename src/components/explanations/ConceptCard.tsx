import React from 'react';
import { Lightbulb, Code2 } from 'lucide-react';

interface ConceptCardProps {
  concept: string;
  algorithmName?: string;
}

export const ConceptCard: React.FC<ConceptCardProps> = ({ concept, algorithmName }) => {
  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-4 shadow-sm hover:border-slate-700/80 transition-colors space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-amber-400/90 uppercase tracking-wider">
            DAA Core Concept
          </span>
        </div>
        {algorithmName && (
          <span className="text-[11px] font-mono text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded border border-slate-800">
            {algorithmName}
          </span>
        )}
      </div>

      <div className="space-y-1">
        <h5 className="text-sm font-semibold text-white flex items-center gap-1.5">
          <Code2 className="w-3.5 h-3.5 text-indigo-400" />
          {concept}
        </h5>
        <p className="text-xs text-slate-400 leading-relaxed">
          The theoretical principle governing this step&apos;s decision and pointer update logic.
        </p>
      </div>
    </div>
  );
};
