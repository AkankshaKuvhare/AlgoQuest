import React from 'react';
import { useBattleStore } from '../../store/battleStore';
import { BattleAlgorithmKey } from '../../types';
import { hasBattleResults, isBattleComplete } from './battleHelpers';
import { BarChart3, Clock, Shuffle, Target, Layers, Trophy } from 'lucide-react';

export const BattleMetrics: React.FC = () => {
  const { algorithmResults, winner, completedAlgorithms } = useBattleStore();

  const algos: { key: BattleAlgorithmKey; name: string }[] = [
    { key: 'naive', name: 'Naive String Matching' },
    { key: 'kmp', name: 'Knuth-Morris-Pratt (KMP)' },
    { key: 'rabin_karp', name: 'Rabin-Karp Algorithm' },
    { key: 'boyer_moore', name: 'Boyer-Moore Algorithm' },
  ];

  if (!hasBattleResults(algorithmResults)) {
    return null;
  }

  const raceComplete = isBattleComplete(algorithmResults, completedAlgorithms);

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          Head-to-Head Comparative Metrics
        </h3>
        <span className="text-xs font-mono text-slate-400">
          All 4 Algorithms Evaluated
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="pb-3 font-semibold">Algorithm</th>
              <th className="pb-3 font-semibold text-right">Execution Time</th>
              <th className="pb-3 font-semibold text-right">Comparisons</th>
              <th className="pb-3 font-semibold text-right">Shifts</th>
              <th className="pb-3 font-semibold text-right">Total Steps</th>
              <th className="pb-3 font-semibold text-right">Matches</th>
              <th className="pb-3 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {algos.map(({ key, name }) => {
              const res = algorithmResults[key];
              if (!res) return null;
              const isWinner = raceComplete && winner?.key === key;
              const isDone = completedAlgorithms[key];

              return (
                <tr
                  key={key}
                  className={`transition-colors ${
                    isWinner ? 'bg-amber-500/10 font-bold' : 'even:bg-slate-950/40 hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-3 flex items-center gap-2 text-slate-200">
                    {isWinner && <Trophy className="w-4 h-4 text-amber-400 shrink-0" />}
                    <span>{name}</span>
                  </td>
                  <td className="py-3 text-right text-emerald-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-500" />
                      {res.execution_time.toFixed(4)} ms
                    </span>
                  </td>
                  <td className="py-3 text-right text-sky-400 font-bold">
                    {res.comparisons}
                  </td>
                  <td className="py-3 text-right text-amber-400">
                    <span className="inline-flex items-center gap-1">
                      <Shuffle className="w-3 h-3 text-amber-500" />
                      {res.shifts}
                    </span>
                  </td>
                  <td className="py-3 text-right text-indigo-300">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3 h-3 text-indigo-500" />
                      {res.steps.length}
                    </span>
                  </td>
                  <td className="py-3 text-right text-rose-400">
                    <span className="inline-flex items-center gap-1">
                      <Target className="w-3 h-3 text-rose-500" />
                      {res.matches.length}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    {isWinner ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        1st Place
                      </span>
                    ) : isDone ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        Completed
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400">
                        Racing
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
