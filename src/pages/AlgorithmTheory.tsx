import React, { useState } from 'react';
import { ALGORITHM_THEORY } from '../data/algorithmTheory';
import { AlgorithmTheoryCard } from '../components/theory';
import { NormalizedAlgorithmKey } from '../utils/telemetry';
import { BookOpen, GraduationCap } from 'lucide-react';

export const AlgorithmTheory: React.FC = () => {
  const [selectedId, setSelectedId] = useState<NormalizedAlgorithmKey>('naive');

  const activeEntry =
    ALGORITHM_THEORY.find((entry) => entry.id === selectedId) ?? ALGORITHM_THEORY[0];

  return (
    <div className="space-y-8 py-2 animate-page-enter">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Design &amp; Analysis of Algorithms Reference</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-indigo-400" />
            <span>Algorithm Theory</span>
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Study the algorithmic strategies, correctness invariants, asymptotic complexity bounds,
            trade-offs, and practical applications of classical string matching algorithms.
          </p>
        </div>
      </div>

      {/* Algorithm Selector Tabs */}
      <div
        role="tablist"
        aria-label="Select algorithm theory"
        className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-slate-900/70 border border-slate-800"
      >
        {ALGORITHM_THEORY.map((entry) => {
          const isActive = entry.id === activeEntry.id;
          return (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedId(entry.id)}
              className={`ui-btn-icon flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <span>{entry.shortName}</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  isActive
                    ? 'bg-indigo-500/40 text-indigo-100'
                    : 'bg-slate-950 text-slate-400 border border-slate-800'
                }`}
              >
                {entry.strategy}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Algorithm Theory Card */}
      <AlgorithmTheoryCard entry={activeEntry} />

      {/* Quick Side-by-Side Complexity Comparison Table */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <BookOpen className="w-4 h-4 text-indigo-400" />
          <span>At-a-Glance Strategy &amp; Complexity Summary</span>
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Algorithm</th>
                <th className="py-2.5 px-4 font-semibold">Strategy</th>
                <th className="py-2.5 px-4 font-semibold">Best</th>
                <th className="py-2.5 px-4 font-semibold">Average</th>
                <th className="py-2.5 px-4 font-semibold">Worst</th>
                <th className="py-2.5 pl-4 font-semibold">Space</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {ALGORITHM_THEORY.map((entry) => (
                <tr
                  key={entry.id}
                  onClick={() => setSelectedId(entry.id)}
                  className={`cursor-pointer transition-colors ${
                    entry.id === activeEntry.id
                      ? 'bg-indigo-500/10'
                      : 'even:bg-slate-950/40 hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-2.5 pr-4 text-white font-semibold">{entry.name}</td>
                  <td className="py-2.5 px-4 text-indigo-300">{entry.strategy}</td>
                  <td className="py-2.5 px-4 text-emerald-400">{entry.complexities.best}</td>
                  <td className="py-2.5 px-4 text-sky-400">{entry.complexities.average}</td>
                  <td className="py-2.5 px-4 text-rose-400">{entry.complexities.worst}</td>
                  <td className="py-2.5 pl-4 text-amber-400">{entry.complexities.space}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AlgorithmTheory;
