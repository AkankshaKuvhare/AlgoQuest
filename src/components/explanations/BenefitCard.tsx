import React from 'react';
import { Zap, Clock } from 'lucide-react';

interface BenefitCardProps {
  benefit: string;
  complexityInsight?: string;
}

export const BenefitCard: React.FC<BenefitCardProps> = ({ benefit, complexityInsight }) => {
  return (
    <div className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-4 shadow-sm hover:border-slate-700/80 transition-colors space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
          <Zap className="w-4 h-4" />
        </div>
        <span className="text-xs font-semibold text-emerald-400/90 uppercase tracking-wider">
          Performance Advantage
        </span>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          {benefit}
        </p>

        {complexityInsight && (
          <div className="pt-2 border-t border-slate-800/60 flex items-start gap-2">
            <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-[11px] font-mono text-indigo-300/90 leading-tight">
              <span className="text-slate-400 font-sans mr-1">Complexity Insight:</span>
              {complexityInsight}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
