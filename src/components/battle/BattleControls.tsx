import React, { useState } from 'react';
import { useBattleStore } from '../../store/battleStore';
import { Swords, RefreshCw, Sliders, AlertCircle, Sparkles } from 'lucide-react';

const PRESETS = [
  {
    name: 'Classic Benchmark',
    text: 'ABABDABACDABABCABAB',
    pattern: 'ABABCABAB',
  },
  {
    name: 'Worst-Case Shift',
    text: 'AAAAAAAAAAAAAAAAAAAAAAAB',
    pattern: 'AAAAB',
  },
  {
    name: 'Multi-Match Repeater',
    text: 'AABAACAADAABAABA',
    pattern: 'AABA',
  },
  {
    name: 'Natural Text',
    text: 'THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG',
    pattern: 'BROWN FOX',
  },
];

export const BattleControls: React.FC = () => {
  const { startBattle, isLoading, error } = useBattleStore();

  const [text, setText] = useState('ABABDABACDABABCABAB');
  const [pattern, setPattern] = useState('ABABCABAB');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedText = text.trim();
    const trimmedPattern = pattern.trim();

    if (!trimmedText) {
      setValidationError('Please enter target text for the battle.');
      return;
    }

    if (!trimmedPattern) {
      setValidationError('Please enter a pattern to compete on.');
      return;
    }

    await startBattle(trimmedText, trimmedPattern);
  };

  const handleSelectPreset = (pText: string, pPattern: string) => {
    setText(pText);
    setPattern(pPattern);
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-400" />
            Arena Match Setup
          </h2>
          <p className="text-xs text-slate-400">
            Define text and pattern inputs to pit all four algorithms in a synchronized head-to-head race.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 font-mono hidden md:inline">Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => handleSelectPreset(p.text, p.pattern)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono transition-colors"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {(validationError || error) && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError || error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Target Text Area */}
          <div className="md:col-span-8 space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
              <span>Arena Target Text (T)</span>
              <span className="text-slate-500 font-mono text-[11px]">{text.length} chars</span>
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter arena text..."
              rows={2}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-mono resize-none"
            />
          </div>

          {/* Pattern Substring */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
              <span>Search Pattern (P)</span>
              <span className="text-slate-500 font-mono text-[11px]">{pattern.length} chars</span>
            </label>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Search pattern..."
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-mono"
            />
          </div>
        </div>

        {/* Start Battle Button */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-500 font-mono flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>4 Concurrent Engine Pipelines Ready</span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Initializing Arena Race...</span>
              </>
            ) : (
              <>
                <Swords className="w-4 h-4" />
                <span>START BATTLE</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
