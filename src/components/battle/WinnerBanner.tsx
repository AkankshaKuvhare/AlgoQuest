import React from 'react';
import { useBattleStore } from '../../store/battleStore';
import { isBattleComplete } from './battleHelpers';
import { Trophy, Crown, Zap, BarChart3, Clock } from 'lucide-react';

export const WinnerBanner: React.FC = () => {
  const { winner, algorithmResults, completedAlgorithms } = useBattleStore();

  if (!winner || !isBattleComplete(algorithmResults, completedAlgorithms)) {
    return null;
  }

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/60 via-indigo-950/40 to-amber-950/60 border border-amber-500/50 shadow-2xl relative overflow-hidden animate-fadeIn">
      {/* Decorative Blur */}
      <div className="absolute right-0 top-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-lg shadow-amber-500/30 text-slate-950">
            <Trophy className="w-8 h-8 fill-current" />
          </div>

          <div className="space-y-1 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <Crown className="w-3.5 h-3.5" />
              <span>ARENA CHAMPION</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              🏆 Winner: {winner.algorithm}
            </h2>
            <p className="text-sm text-slate-300 font-medium">
              {winner.reason}
            </p>
          </div>
        </div>

        {/* Winner Highlight Stat Pill */}
        <div className="flex items-center gap-4 bg-slate-950/70 p-3 rounded-xl border border-amber-500/30 font-mono text-xs">
          <div className="flex items-center gap-1.5 text-slate-300">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>{winner.executionTime.toFixed(4)} ms</span>
          </div>
          <span className="text-slate-600">|</span>
          <div className="flex items-center gap-1.5 text-slate-300">
            <BarChart3 className="w-4 h-4 text-sky-400" />
            <span>{winner.comparisons} comparisons</span>
          </div>
          <span className="text-slate-600">|</span>
          <div className="flex items-center gap-1 text-amber-400 font-bold">
            <Zap className="w-3.5 h-3.5" />
            <span>1st Place</span>
          </div>
        </div>
      </div>
    </div>
  );
};
