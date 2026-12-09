import React from 'react';
import { Link } from 'react-router-dom';
import { Swords, Zap, BarChart3, Trophy, ArrowRight, ShieldCheck, Cpu } from 'lucide-react';

const ALGORITHMS = [
  {
    name: 'Naive String Matching',
    badge: 'Brute Force',
    time: 'O(n × m)',
    space: 'O(1)',
    description: 'The baseline sliding-window pattern comparator testing every alignment position sequentially.',
  },
  {
    name: 'Knuth-Morris-Pratt (KMP)',
    badge: 'Prefix Function',
    time: 'O(n + m)',
    space: 'O(m)',
    description: 'Skips redundant character comparisons by precomputing the Longest Prefix Suffix (LPS) table.',
  },
  {
    name: 'Rabin-Karp',
    badge: 'Rolling Hash',
    time: 'O(n + m) avg',
    space: 'O(1)',
    description: 'Applies hash signatures to quickly filter candidate substrings before direct verification.',
  },
  {
    name: 'Boyer-Moore',
    badge: 'Heuristic Jump',
    time: 'O(n / m) best',
    space: 'O(Σ + m)',
    description: 'Searches from right-to-left using bad-character and good-suffix jump tables for ultra-fast matching.',
  },
];

export const Home: React.FC = () => {
  return (
    <div className="space-y-16 py-6 animate-page-enter">
      {/* Hero Section */}
      <section className="text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium tracking-wide">
          <Swords className="w-3.5 h-3.5" />
          <span>Interactive DAA Learning &amp; Battle Platform</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
          Pattern Quest: <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            The Algorithm Arena
          </span>
        </h1>

        <p className="text-lg text-slate-300 leading-relaxed">
          Master classical string matching algorithms through interactive visual execution, side-by-side
          performance metrics, competitive missions, and arena leaderboards.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            to="/dashboard"
            className="ui-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/30"
          >
            <span>Enter the Arena</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium border border-slate-700 transition-colors"
          >
            <span>Create Free Account</span>
          </Link>
        </div>
      </section>

      {/* 4 Core Algorithms Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Cpu className="w-6 h-6 text-indigo-400" />
              Featured String Algorithms
            </h2>
            <p className="text-sm text-slate-400">
              Four fundamental algorithms ready for step-by-step visualization and metric analysis.
            </p>
          </div>
          <span className="text-xs font-mono text-indigo-400 bg-indigo-950/60 px-3 py-1 rounded-full border border-indigo-800/40 w-fit">
            Foundation Ready
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ALGORITHMS.map((algo) => (
            <div
              key={algo.name}
              className="ui-card-hover p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {algo.badge}
                  </span>
                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                    <span>Time: <strong className="text-slate-200">{algo.time}</strong></span>
                    <span>Space: <strong className="text-slate-200">{algo.space}</strong></span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-white">{algo.name}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{algo.description}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Module Scaffolding Ready
                </span>
                <span className="font-mono text-slate-400">Next Phase</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Key Arena Features */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
        <div className="ui-card-hover p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-base">Interactive Visualizer</h3>
          <p className="text-sm text-slate-400">
            Step through pointer movements, pattern shifts, LPS table calculations, and jump tables in real-time.
          </p>
        </div>

        <div className="ui-card-hover p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-base">Benchmark Comparison</h3>
          <p className="text-sm text-slate-400">
            Pit algorithms head-to-head on worst-case patterns, random texts, and natural language datasets.
          </p>
        </div>

        <div className="ui-card-hover p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <Trophy className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-white text-base">Missions &amp; Scoring</h3>
          <p className="text-sm text-slate-400">
            Complete challenges, debug pattern mismatches under time constraints, and climb the arena leaderboard.
          </p>
        </div>
      </section>
    </div>
  );
};
