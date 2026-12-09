import React from 'react';
import { BattleProvider } from '../store/battleStore';
import { BattleControls } from '../components/battle/BattleControls';
import { BattleArena as BattleArenaContent } from '../components/battle/BattleArena';
import { Swords, Flame } from 'lucide-react';

export const BattleArenaPage: React.FC = () => {
  return (
    <BattleProvider>
      <div className="space-y-8 py-2 animate-page-enter">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-gradient-to-r from-amber-500/10 to-indigo-500/10 border border-amber-500/20 text-amber-300">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Synchronized 4-Way Algorithm Showdown</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <Swords className="w-8 h-8 text-indigo-400" />
              Algorithm Battle Arena
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Pit Naive String Matching, Knuth-Morris-Pratt, Rabin-Karp, and Boyer-Moore head-to-head
              in real-time to benchmark runtime execution and character comparison efficiency.
            </p>
          </div>

          <div className="shrink-0">
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
              Arena Engine: <strong className="text-indigo-400">Pure DAA Telemetry</strong>
            </span>
          </div>
        </div>

        {/* Input Setup Controls */}
        <BattleControls />

        {/* Middle & Bottom: Four Race Cards, Global Timeline & Metrics */}
        <BattleArenaContent />
      </div>
    </BattleProvider>
  );
};

export default BattleArenaPage;
