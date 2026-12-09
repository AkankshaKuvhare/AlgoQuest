import React from 'react';
import { BenchmarkDataRow } from '../../types';
import { BarChart3, Clock, Shuffle, Target } from 'lucide-react';

export interface BenchmarkTableProps {
  rows: BenchmarkDataRow[];
}

export const BenchmarkTable: React.FC<BenchmarkTableProps> = ({ rows }) => {
  if (rows.length === 0) {
    return null;
  }

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          <span>Benchmark Results Table</span>
        </h3>
        <span className="text-xs font-mono text-slate-400">
          {rows.length} measurement row(s)
        </span>
      </div>

      <div className="overflow-x-auto max-h-[420px]">
        <table className="w-full text-left font-mono text-xs">
          <thead className="sticky top-0 bg-slate-900">
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2.5 pr-4 font-semibold">Input Size</th>
              <th className="py-2.5 pr-4 font-semibold">Algorithm</th>
              <th className="py-2.5 px-4 font-semibold text-right">Execution Time</th>
              <th className="py-2.5 px-4 font-semibold text-right">Comparisons</th>
              <th className="py-2.5 px-4 font-semibold text-right">Shifts</th>
              <th className="py-2.5 pl-4 font-semibold text-right">Matches</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {rows.map((row, idx) => (
              <tr
                key={`${row.text_size}-${row.algorithm}-${idx}`}
                className="even:bg-slate-950/40 hover:bg-slate-800/40 transition-colors"
              >
                <td className="py-2.5 pr-4 text-slate-200 font-bold">
                  {row.text_size.toLocaleString()}
                </td>
                <td className="py-2.5 pr-4 text-indigo-300">{row.algorithm}</td>
                <td className="py-2.5 px-4 text-right text-emerald-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-500" />
                    {row.execution_time.toFixed(4)} ms
                  </span>
                </td>
                <td className="py-2.5 px-4 text-right text-sky-400 font-bold">
                  {row.comparisons.toLocaleString()}
                </td>
                <td className="py-2.5 px-4 text-right text-amber-400">
                  <span className="inline-flex items-center gap-1">
                    <Shuffle className="w-3 h-3 text-amber-500" />
                    {row.shifts.toLocaleString()}
                  </span>
                </td>
                <td className="py-2.5 pl-4 text-right text-rose-400">
                  <span className="inline-flex items-center gap-1">
                    <Target className="w-3 h-3 text-rose-500" />
                    {row.matches.toLocaleString()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
