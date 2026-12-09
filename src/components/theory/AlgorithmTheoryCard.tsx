import React from 'react';
import { Link } from 'react-router-dom';
import { AlgorithmTheoryEntry } from '../../data/algorithmTheory';
import { CorrectnessExplorer } from './CorrectnessExplorer';
import { VisualAidCard } from './VisualAidCard';
import {
  BookOpen,
  Lightbulb,
  Compass,
  CheckCircle2,
  XCircle,
  Cpu,
  Zap,
  LayoutDashboard,
  Swords,
  BarChart3,
  ArrowRight,
} from 'lucide-react';

export interface AlgorithmTheoryCardProps {
  entry: AlgorithmTheoryEntry;
}

export const AlgorithmTheoryCard: React.FC<AlgorithmTheoryCardProps> = ({ entry }) => {
  return (
    <article className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-6 animate-fadeIn">
      {/* Header & Strategy */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              {entry.badge}
            </span>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-slate-950 text-cyan-300 border border-slate-800">
              Strategy: {entry.strategy}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">{entry.name}</h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">{entry.overview}</p>
        </div>
      </div>

      {/* Core Idea & Step-by-Step Intuition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4" />
            <span>Core Idea</span>
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">{entry.coreIdea}</p>
        </div>

        <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            <span>Step-by-Step Intuition</span>
          </h3>
          <ol className="space-y-1.5 text-xs text-slate-300 list-decimal list-inside">
            {entry.intuitionSteps.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Visual Aid Diagram */}
      <VisualAidCard visualAid={entry.visualAid} />

      {/* Correctness Explorer */}
      <CorrectnessExplorer algorithmName={entry.shortName} correctness={entry.correctness} />

      {/* Time & Space Complexity */}
      <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-indigo-400" />
          <span>Asymptotic Time &amp; Space Complexity</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-[11px] text-slate-500">Best Case</div>
            <div className="text-base font-bold text-emerald-400">{entry.complexities.best}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-[11px] text-slate-500">Average Case</div>
            <div className="text-base font-bold text-sky-400">{entry.complexities.average}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-[11px] text-slate-500">Worst Case</div>
            <div className="text-base font-bold text-rose-400">{entry.complexities.worst}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-[11px] text-slate-500">Space Complexity</div>
            <div className="text-base font-bold text-amber-400">{entry.complexities.space}</div>
          </div>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">{entry.complexities.notes}</p>
      </div>

      {/* Advantages, Limitations, Applications */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
          <h3 className="font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Advantages</span>
          </h3>
          <ul className="space-y-1.5 text-slate-300">
            {entry.advantages.map((item) => (
              <li key={item} className="leading-relaxed">
                • {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
          <h3 className="font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
            <XCircle className="w-4 h-4" />
            <span>Limitations</span>
          </h3>
          <ul className="space-y-1.5 text-slate-300">
            {entry.limitations.map((item) => (
              <li key={item} className="leading-relaxed">
                • {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-2">
          <h3 className="font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Cpu className="w-4 h-4" />
            <span>Typical Applications</span>
          </h3>
          <ul className="space-y-1.5 text-slate-300">
            {entry.applications.map((item) => (
              <li key={item} className="leading-relaxed">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* When to Use vs When NOT to Use */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40 space-y-2">
          <h3 className="font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>When to Use</span>
          </h3>
          <ul className="space-y-1.5 text-slate-300">
            {entry.whenToUse.map((item) => (
              <li key={item} className="leading-relaxed">
                • {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/40 space-y-2">
          <h3 className="font-semibold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>When NOT to Use</span>
          </h3>
          <ul className="space-y-1.5 text-slate-300">
            {entry.whenNotToUse.map((item) => (
              <li key={item} className="leading-relaxed">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Quick Navigation Links */}
      <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-mono text-slate-400">
          Explore {entry.shortName} interactively:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/dashboard"
            className="ui-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Run Visualizer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/battle"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
          >
            <Swords className="w-3.5 h-3.5 text-amber-400" />
            <span>Battle Arena</span>
          </Link>
          <Link
            to="/complexity-lab"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Complexity Lab</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
