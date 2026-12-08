import React from 'react';
import { AlgorithmStep, ExplanationLevel } from '../../types';
import { useOptionalVisualizationStore } from '../../store/visualizationStore';
import { explanationService } from '../../services/explanationService';
import { ExplanationLevelSelector } from './ExplanationLevelSelector';
import { ExplanationCard } from './ExplanationCard';
import { ConceptCard } from './ConceptCard';
import { BenefitCard } from './BenefitCard';
import { GraduationCap, Sparkles } from 'lucide-react';

export interface AlgorithmCoachProps {
  algorithm?: string;
  step?: AlgorithmStep | null;
  level?: ExplanationLevel;
  onLevelChange?: (level: ExplanationLevel) => void;
  stepIndex?: number;
  totalSteps?: number;
  title?: string;
  className?: string;
}

export const AlgorithmCoach: React.FC<AlgorithmCoachProps> = ({
  algorithm: propAlgorithm,
  step: propStep,
  level: propLevel,
  onLevelChange: propOnLevelChange,
  stepIndex: propStepIndex,
  totalSteps: propTotalSteps,
  title = 'Algorithm Coach',
  className = '',
}) => {
  // Access visualization store optionally so prop-driven usage (e.g., BattleArena) works without VisualizationProvider
  const vizStore = useOptionalVisualizationStore();

  const activeAlgorithm = propAlgorithm ?? vizStore?.selectedAlgorithm ?? 'Algorithm';
  const activeStep = propStep !== undefined ? propStep : (vizStore?.currentStep ?? null);
  const activeLevel = propLevel ?? vizStore?.explanationLevel ?? 'intermediate';
  const handleLevelChange = propOnLevelChange ?? vizStore?.setExplanationLevel ?? (() => {});
  const activeStepIndex = propStepIndex ?? vizStore?.currentStepIndex ?? 0;
  const activeTotalSteps = propTotalSteps ?? vizStore?.steps.length ?? 0;

  const explanation = explanationService.getStepExplanation(
    activeAlgorithm,
    activeStep,
    activeLevel
  );

  return (
    <section
      aria-label="Educational Algorithm Coach"
      className={`rounded-2xl bg-slate-900/70 border border-slate-800 p-5 shadow-xl space-y-4 backdrop-blur-sm ${className}`}
    >
      {/* Coach Header & Level Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600/30 to-purple-600/30 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                {title}
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              </h3>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {activeAlgorithm}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live step-by-step theoretical analysis and complexity insights.
            </p>
          </div>
        </div>

        {/* 3-Tier Explanation Depth Switcher */}
        <ExplanationLevelSelector
          currentLevel={activeLevel}
          onSelectLevel={handleLevelChange}
        />
      </div>

      {/* Main Step Explanation Card */}
      <ExplanationCard
        explanation={explanation}
        level={activeLevel}
        stepIndex={activeStepIndex}
        totalSteps={activeTotalSteps}
      />

      {/* DAA Concept & Performance Advantage Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <ConceptCard concept={explanation.concept} algorithmName={activeAlgorithm} />
        <BenefitCard
          benefit={explanation.benefit}
          complexityInsight={explanation.complexityInsight}
        />
      </div>
    </section>
  );
};
