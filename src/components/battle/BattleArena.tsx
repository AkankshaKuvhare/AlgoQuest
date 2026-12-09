import React from 'react';
import { useBattleStore } from '../../store/battleStore';
import { AlgorithmRaceCard } from './AlgorithmRaceCard';
import { WinnerBanner } from './WinnerBanner';
import { BattleInsights } from './BattleInsights';
import { BattleMetrics } from './BattleMetrics';
import { BattleTimeline } from './BattleTimeline';
import { AlgorithmCoach } from '../explanations';
import { hasBattleResults } from './battleHelpers';
import { Swords } from 'lucide-react';

export const BattleArena: React.FC = () => {
  const {
    algorithmResults,
    isLoading,
    selectedBattleAlgorithm,
    currentBattleStep,
    explanationLevel,
    setExplanationLevel,
  } = useBattleStore();

  const hasResults = hasBattleResults(algorithmResults);

  const algoDisplayNames: Record<string, string> = {
    naive: 'Naive Search',
    kmp: 'Knuth-Morris-Pratt (KMP)',
    rabin_karp: 'Rabin-Karp',
    boyer_moore: 'Boyer-Moore',
  };

  const selectedResult = algorithmResults[selectedBattleAlgorithm];
  const selectedStepIdx = currentBattleStep[selectedBattleAlgorithm] ?? 0;
  const selectedStep =
    selectedResult && selectedResult.steps.length > 0
      ? selectedResult.steps[Math.min(selectedStepIdx, selectedResult.steps.length - 1)]
      : null;

  if (isLoading) {
    return (
      <div className="space-y-4 animate-fadeIn">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto">
            <Swords className="w-5 h-5 animate-spin" />
          </div>
          <h3 className="text-base font-bold text-white">Launching 4 Algorithm Engines...</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Executing Naive, KMP, Rabin-Karp, and Boyer-Moore concurrently on the backend.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-4 animate-pulse"
            >
              <div className="flex justify-between">
                <div className="h-5 w-20 rounded bg-slate-800" />
                <div className="h-5 w-16 rounded-full bg-slate-800" />
              </div>
              <div className="h-6 w-36 rounded bg-slate-800/80" />
              <div className="h-2 w-full rounded-full bg-slate-800" />
              <div className="h-12 w-full rounded-xl bg-slate-800/70" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-12 rounded-xl bg-slate-800/60" />
                <div className="h-12 rounded-xl bg-slate-800/60" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!hasResults) {
    return (
      <div className="p-14 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 text-center space-y-3 animate-fadeIn">
        <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/60 text-indigo-400 flex items-center justify-center mx-auto">
          <Swords className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-200">
          No battle started
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Configure target text and search pattern above, then click &ldquo;START BATTLE&rdquo; to
          launch the synchronized four-way race.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Winner Celebration Banner (if battle completed) */}
      <WinnerBanner />

      {/* 1b. Post-Battle Educational Insights (if battle completed) */}
      <BattleInsights />

      {/* 2. Four Algorithm Race Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <AlgorithmRaceCard
          algoKey="naive"
          displayName="Naive Search"
          badge="Brute Force"
          accentColor="slate"
        />
        <AlgorithmRaceCard
          algoKey="kmp"
          displayName="Knuth-Morris-Pratt"
          badge="LPS Table"
          accentColor="indigo"
        />
        <AlgorithmRaceCard
          algoKey="rabin_karp"
          displayName="Rabin-Karp"
          badge="Rolling Hash"
          accentColor="cyan"
        />
        <AlgorithmRaceCard
          algoKey="boyer_moore"
          displayName="Boyer-Moore"
          badge="Bad Character"
          accentColor="amber"
        />
      </div>

      {/* 3. Global Synchronized Battle Timeline */}
      <BattleTimeline />

      {/* 4. Live Algorithm Coach for Focused Algorithm Card */}
      {selectedResult && (
        <AlgorithmCoach
          algorithm={algoDisplayNames[selectedBattleAlgorithm] || selectedBattleAlgorithm}
          step={selectedStep}
          level={explanationLevel}
          onLevelChange={setExplanationLevel}
          stepIndex={selectedStepIdx}
          totalSteps={selectedResult.steps.length}
          title={`Battle Coach: ${algoDisplayNames[selectedBattleAlgorithm] || selectedBattleAlgorithm}`}
        />
      )}

      {/* 5. Comparative Scorecard & Telemetry Metrics */}
      <BattleMetrics />
    </div>
  );
};
