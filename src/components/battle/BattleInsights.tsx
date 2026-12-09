import React, { useMemo } from 'react';
import { useBattleStore } from '../../store/battleStore';
import { isBattleComplete } from './battleHelpers';
import { buildBattleInsightsData } from '../../utils/battleInsights';
import {
  Trophy,
  Lightbulb,
  BarChart3,
  BookOpen,
  Compass,
  Clock,
  Shuffle,
  Target,
  Layers,
  CheckCircle2,
} from 'lucide-react';

function formatSavedDelta(value: number): string {
  if (value === 0) return '0';
  if (value > 0) return `${value} saved`;
  return `${Math.abs(value)} fewer`;
}

function formatTimeDelta(value: number): string {
  if (value === 0) return '0.0000 ms';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(4)} ms`;
}

export const BattleInsights: React.FC = () => {
  const {
    algorithmResults,
    completedAlgorithms,
    winner,
    battleText,
    battlePattern,
  } = useBattleStore();

  const raceComplete = isBattleComplete(algorithmResults, completedAlgorithms);

  const insights = useMemo(() => {
    if (!winner || !raceComplete) return null;
    return buildBattleInsightsData(
      algorithmResults,
      winner,
      battleText.length,
      battlePattern.length
    );
  }, [winner, raceComplete, algorithmResults, battleText.length, battlePattern.length]);

  if (!insights) {
    return null;
  }

  const { summary, winnerExplanation, comparisonRows, theoreticalRows, recommendations } =
    insights;

  return (
    <section
      aria-label="Battle Insights"
      className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-6 animate-fadeIn"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            <span>Battle Insights &amp; DAA Analysis</span>
          </h3>
          <p className="text-xs text-slate-400">
            Post-battle telemetry breakdown explaining why {summary.winnerName} outperformed on this input.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800 w-fit">
          n = {battleText.length} | m = {battlePattern.length}
        </span>
      </div>

      {/* Section 1: Battle Summary */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-amber-400" />
          <span>Battle Summary</span>
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-amber-500/30 space-y-1">
            <div className="text-[11px] text-slate-500">Winner</div>
            <div className="text-sm font-bold text-amber-300 truncate" title={summary.winnerName}>
              {summary.winnerName}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>Execution Time</span>
            </div>
            <div className="text-sm font-bold text-emerald-400">
              {summary.executionTime.toFixed(4)} ms
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <BarChart3 className="w-3 h-3 text-sky-400" />
              <span>Comparisons</span>
            </div>
            <div className="text-sm font-bold text-sky-400">{summary.comparisons}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Shuffle className="w-3 h-3 text-amber-400" />
              <span>Window Shifts</span>
            </div>
            <div className="text-sm font-bold text-amber-400">{summary.shifts}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Target className="w-3 h-3 text-rose-400" />
              <span>Matches Found</span>
            </div>
            <div className="text-sm font-bold text-rose-400">{summary.matchesFound}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <Layers className="w-3 h-3 text-indigo-400" />
              <span>Total Steps</span>
            </div>
            <div className="text-sm font-bold text-indigo-300">{summary.totalSteps}</div>
          </div>
        </div>
      </div>

      {/* Section 2: Why the Winner Won */}
      <div className="p-4 rounded-xl bg-slate-950/70 border border-indigo-500/20 space-y-1.5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
          <Lightbulb className="w-3.5 h-3.5 text-indigo-400" />
          <span>Why the Winner Won</span>
        </h4>
        <p className="text-sm text-slate-200 leading-relaxed">{winnerExplanation}</p>
      </div>

      {/* Section 3: Comparison Against Others */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Comparison Against Others</span>
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Algorithm</th>
                <th className="py-2.5 px-3 font-semibold text-right">Execution Time</th>
                <th className="py-2.5 px-3 font-semibold text-right">Comparisons</th>
                <th className="py-2.5 px-3 font-semibold text-right">Shifts</th>
                <th className="py-2.5 px-3 font-semibold text-right">Matches</th>
                <th className="py-2.5 px-3 font-semibold text-right">Time Diff</th>
                <th className="py-2.5 px-3 font-semibold text-right">Comparisons Saved</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Shifts Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {comparisonRows.map((row) => (
                <tr
                  key={row.key}
                  className={`transition-colors ${
                    row.isWinner ? 'bg-amber-500/10 font-bold' : 'even:bg-slate-950/40 hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-2.5 pr-4 text-slate-200 flex items-center gap-2">
                    {row.isWinner && <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    <span>{row.algorithm}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right text-emerald-400">
                    {row.executionTime.toFixed(4)} ms
                  </td>
                  <td className="py-2.5 px-3 text-right text-sky-400">{row.comparisons}</td>
                  <td className="py-2.5 px-3 text-right text-amber-400">{row.shifts}</td>
                  <td className="py-2.5 px-3 text-right text-rose-400">{row.matches}</td>
                  <td className="py-2.5 px-3 text-right text-slate-300">
                    {row.isWinner ? 'Winner' : formatTimeDelta(row.timeDeltaMs)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-300">
                    {row.isWinner ? 'Baseline' : formatSavedDelta(row.comparisonsDelta)}
                  </td>
                  <td className="py-2.5 pl-3 text-right text-slate-300">
                    {row.isWinner ? 'Baseline' : formatSavedDelta(row.shiftsDelta)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Observed vs Theoretical */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
          <span>Observed vs Theoretical</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {theoreticalRows.map((row) => (
            <div
              key={row.key}
              className={`p-3.5 rounded-xl bg-slate-950/80 border space-y-2 text-xs ui-card-hover ${
                row.isWinner ? 'border-amber-500/40' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white truncate" title={row.algorithm}>
                  {row.algorithm}
                </span>
                {row.isWinner && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                    Winner
                  </span>
                )}
              </div>
              <div className="font-mono text-[11px] space-y-1">
                <div>
                  <span className="text-slate-500">Expected: </span>
                  <span className="text-indigo-300">{row.theoreticalComplexity}</span>
                </div>
                <div>
                  <span className="text-slate-500">Observed: </span>
                  <span className="text-emerald-300">{row.observedBehavior}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Practical Recommendations */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-indigo-400" />
          <span>When to Use Each Algorithm</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {recommendations.map((rec) => (
            <div
              key={rec.key}
              className={`p-3.5 rounded-xl bg-slate-950/80 border space-y-2 text-xs ui-card-hover ${
                rec.isWinner ? 'border-emerald-500/40' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-white">{rec.title}</span>
                {rec.isWinner && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              </div>
              <ul className="space-y-1 text-slate-400">
                {rec.useCases.map((useCase) => (
                  <li key={useCase}>• {useCase}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
