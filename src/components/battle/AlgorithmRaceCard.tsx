import React, { useMemo } from 'react';
import { useBattleStore } from '../../store/battleStore';
import { BattleAlgorithmKey } from '../../types';
import { buildCumulativeMetrics } from '../../utils/telemetry';
import { isBattleComplete } from './battleHelpers';
import { AnimatedNumber } from '../common/AnimatedNumber';
import {
  Trophy,
  Crown,
  Activity,
  CheckCircle2,
  Clock,
  BarChart3,
  Shuffle,
  Target,
} from 'lucide-react';

interface AlgorithmRaceCardProps {
  algoKey: BattleAlgorithmKey;
  displayName: string;
  badge: string;
  accentColor: string;
}

const ACCENT_TEXT_CLASSES: Record<string, string> = {
  slate: 'text-slate-400',
  indigo: 'text-indigo-400',
  cyan: 'text-cyan-400',
  amber: 'text-amber-400',
};

export const AlgorithmRaceCard: React.FC<AlgorithmRaceCardProps> = ({
  algoKey,
  displayName,
  badge,
  accentColor,
}) => {
  const {
    algorithmResults,
    currentBattleStep,
    completedAlgorithms,
    isBattleRunning,
    winner,
    selectedBattleAlgorithm,
    setSelectedBattleAlgorithm,
  } = useBattleStore();

  const isSelected = selectedBattleAlgorithm === algoKey;
  const result = algorithmResults[algoKey];
  const stepIdx = currentBattleStep[algoKey] ?? 0;
  const isCompleted = completedAlgorithms[algoKey] ?? false;
  const raceComplete = isBattleComplete(algorithmResults, completedAlgorithms);
  const isWinner = raceComplete && winner?.key === algoKey;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      setSelectedBattleAlgorithm(algoKey);
    }
  };

  const cumulativeMetrics = useMemo(
    () => buildCumulativeMetrics(result?.steps ?? [], result?.algorithm),
    [result]
  );

  if (!result) {
    return (
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
            {badge}
          </span>
          <span className="text-xs font-mono text-slate-500">Standby</span>
        </div>
        <h3 className="text-lg font-bold text-slate-300">{displayName}</h3>
        <p className="text-xs text-slate-500">
          Awaiting battle start to execute and stream telemetry.
        </p>
      </div>
    );
  }

  const totalSteps = result.steps.length;
  const currentStepNum = totalSteps > 0 ? stepIdx + 1 : 0;
  const progressPercent = totalSteps > 0 ? Math.min(100, Math.round((currentStepNum / totalSteps) * 100)) : 0;
  const currentStep = result.steps[stepIdx];

  const liveMetrics =
    totalSteps > 0 && stepIdx >= 0 && stepIdx < cumulativeMetrics.length
      ? cumulativeMetrics[stepIdx]
      : { comparisons: 0, shifts: 0, matchesFound: 0 };
  const liveComparisons = liveMetrics.comparisons;
  const liveShifts = liveMetrics.shifts;
  const liveMatchesCount = liveMetrics.matchesFound;

  // Status computation
  let statusBadge = (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
      Ready
    </span>
  );

  if (isWinner) {
    statusBadge = (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/20">
        <Crown className="w-3.5 h-3.5 text-amber-400" />
        WINNER
      </span>
    );
  } else if (isCompleted) {
    statusBadge = (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
        Finished
      </span>
    );
  } else if (isBattleRunning) {
    statusBadge = (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-sky-500/15 text-sky-300 border border-sky-500/40">
        <Activity className="w-3 h-3 animate-spin" />
        Running
      </span>
    );
  }

  return (
    <div
      onClick={() => setSelectedBattleAlgorithm(algoKey)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Select ${displayName} for educational coaching`}
      className={`p-6 rounded-2xl bg-slate-900/80 border transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 flex flex-col justify-between space-y-5 relative overflow-hidden cursor-pointer ${
        isWinner
          ? 'border-amber-500/80 shadow-xl shadow-amber-500/15 ring-2 ring-amber-500/40'
          : isSelected
          ? 'border-indigo-500/80 shadow-xl shadow-indigo-500/10 ring-2 ring-indigo-500/50'
          : isCompleted
          ? 'border-emerald-500/40 hover:border-emerald-500/60'
          : isBattleRunning
          ? 'border-sky-500/50 shadow-md shadow-sky-950/30'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Winner ambient glow */}
      {isWinner && (
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      )}

      {/* Header */}
      <div className="space-y-1 relative z-10">
        <div className="flex items-center justify-between">
          <span
            className={`text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 ${
              ACCENT_TEXT_CLASSES[accentColor] ?? 'text-slate-400'
            } border border-slate-700`}
          >
            {badge}
          </span>
          <div className="flex items-center gap-1.5">
            {isSelected && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                Coach Focus
              </span>
            )}
            {statusBadge}
          </div>
        </div>
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          {displayName}
          {isWinner && <Trophy className="w-4 h-4 text-amber-400" />}
        </h3>
      </div>

      {/* Progress Bar & Current Step */}
      <div className="space-y-1.5 relative z-10">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">Step Progress</span>
          <span className="font-bold text-white">
            <AnimatedNumber value={currentStepNum} />{' '}
            <span className="text-slate-500 font-normal">/ {totalSteps}</span>{' '}
            <span className="text-indigo-400 ml-1">
              (<AnimatedNumber value={progressPercent} />%)
            </span>
          </span>
        </div>
        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full transition-[width] duration-200 ease-out rounded-full ${
              isWinner
                ? 'bg-gradient-to-r from-amber-500 to-amber-300'
                : isCompleted
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Current Step Action Preview */}
      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs font-mono text-slate-300 min-h-[50px] flex items-center justify-between gap-2">
        <span className="text-slate-400 truncate max-w-[200px]" title={currentStep?.description}>
          {currentStep?.description || 'Awaiting execution...'}
        </span>
        <span
          className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-semibold border ${
            currentStep?.matched === true
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : currentStep?.matched === false
              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              : 'bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          {currentStep?.action.replace(/_/g, ' ') || 'STANDBY'}
        </span>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1 border-t border-slate-800/60 relative z-10">
        {/* Comparisons */}
        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/60 space-y-0.5">
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <BarChart3 className="w-3 h-3 text-sky-400" />
            <span>Comparisons</span>
          </div>
          <div className="text-sm font-bold text-sky-400">
            <AnimatedNumber value={liveComparisons} />{' '}
            <span className="text-[10px] text-slate-500 font-normal">/ {result.comparisons}</span>
          </div>
        </div>

        {/* Shifts */}
        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/60 space-y-0.5">
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <Shuffle className="w-3 h-3 text-amber-400" />
            <span>Shifts</span>
          </div>
          <div className="text-sm font-bold text-amber-400">
            <AnimatedNumber value={liveShifts} />{' '}
            <span className="text-[10px] text-slate-500 font-normal">/ {result.shifts}</span>
          </div>
        </div>

        {/* Matches */}
        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/60 space-y-0.5">
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <Target className="w-3 h-3 text-rose-400" />
            <span>Matches</span>
          </div>
          <div className="text-sm font-bold text-rose-400">
            <AnimatedNumber value={liveMatchesCount} />{' '}
            <span className="text-[10px] text-slate-500 font-normal">/ {result.matches.length}</span>
          </div>
        </div>

        {/* Execution Time */}
        <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/60 space-y-0.5">
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <Clock className="w-3 h-3 text-emerald-400" />
            <span>Time</span>
          </div>
          <div className="text-sm font-bold text-emerald-400">
            <AnimatedNumber value={result.execution_time} decimals={4} />{' '}
            <span className="text-[10px] text-slate-500">ms</span>
          </div>
        </div>
      </div>
    </div>
  );
};
