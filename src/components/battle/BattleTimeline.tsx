import React from 'react';
import { useBattleStore } from '../../store/battleStore';
import { Play, Pause, RotateCcw, SkipBack, SkipForward, Gauge } from 'lucide-react';

const BATTLE_SPEEDS = [0.25, 0.5, 1, 2, 4];

export const BattleTimeline: React.FC = () => {
  const {
    isBattleRunning,
    currentGlobalStep,
    maxSteps,
    battleSpeed,
    pauseBattle,
    resumeBattle,
    resetBattle,
    stepForward,
    stepBackward,
    jumpToBattleStep,
    setBattleSpeed,
  } = useBattleStore();

  const isAtStart = currentGlobalStep === 0;
  const isAtEnd = maxSteps === 0 || currentGlobalStep >= maxSteps;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    jumpToBattleStep(Number(e.target.value));
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
      {/* Timeline Scrubber */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">Global Synchronized Timeline</span>
          <span className="text-indigo-400 font-bold">
            {maxSteps > 0 ? currentGlobalStep : 0}{' '}
            <span className="text-slate-600 font-normal">/</span> {maxSteps} ticks
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={maxSteps}
          value={currentGlobalStep}
          disabled={maxSteps === 0}
          onChange={handleSliderChange}
          aria-label="Synchronized battle timeline scrubber"
          className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-800 focus:outline-none"
        />
      </div>

      {/* Control Buttons & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        {/* Playback Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Reset */}
          <button
            onClick={resetBattle}
            disabled={maxSteps === 0 || isAtStart}
            title="Reset battle to beginning"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Previous Step */}
          <button
            onClick={stepBackward}
            disabled={maxSteps === 0 || isAtStart}
            title="Step backward"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause */}
          {isBattleRunning ? (
            <button
              onClick={pauseBattle}
              title="Pause battle"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm shadow-lg shadow-amber-600/30 transition-all duration-200"
            >
              <Pause className="w-4 h-4" />
              <span>Pause Race</span>
            </button>
          ) : (
            <button
              onClick={resumeBattle}
              disabled={maxSteps === 0}
              title="Resume battle"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4" />
              <span>{isAtEnd ? 'Replay Race' : 'Resume Race'}</span>
            </button>
          )}

          {/* Next Step */}
          <button
            onClick={stepForward}
            disabled={maxSteps === 0 || isAtEnd}
            title="Step forward"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <div className="flex items-center gap-1 px-2 text-xs text-slate-400 font-mono">
            <Gauge className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Speed:</span>
          </div>

          <div className="flex items-center gap-1">
            {BATTLE_SPEEDS.map((spd) => (
              <button
                key={spd}
                onClick={() => setBattleSpeed(spd)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors ${
                  battleSpeed === spd
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
