import React from 'react';
import { Trophy, Clock, Swords } from 'lucide-react';

export const Leaderboard: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4 animate-page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Trophy className="w-8 h-8 text-amber-400" />
            Arena Leaderboard
          </h1>
          <p className="text-sm text-slate-400">
            Global challenger rankings based on missions completed, speed, and algorithm efficiency.
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-mono font-medium w-fit">
          Season 1 Preview
        </span>
      </div>

      <div className="ui-card-hover rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
          <Clock className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Leaderboard Rankings Pending</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Leaderboard ranking calculations will activate once missions and algorithm gameplay scoring are completed in the next phase.
        </p>
        <div className="inline-flex items-center gap-2 text-xs font-mono text-indigo-400 bg-indigo-950/40 px-3.5 py-1.5 rounded-lg border border-indigo-800/40">
          <Swords className="w-3.5 h-3.5" />
          <span>User &amp; Auth Schema Ready for Scores</span>
        </div>
      </div>
    </div>
  );
};
