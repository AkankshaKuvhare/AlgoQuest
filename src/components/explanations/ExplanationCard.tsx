import React from 'react';
import { StepExplanation, ExplanationLevel } from '../../types';
import { Sparkles, CheckCircle2, XCircle, ArrowRight, Activity, ShieldCheck } from 'lucide-react';

interface ExplanationCardProps {
  explanation: StepExplanation;
  level: ExplanationLevel;
  stepIndex?: number;
  totalSteps?: number;
}

export const ExplanationCard: React.FC<ExplanationCardProps> = ({
  explanation,
  level,
  stepIndex,
  totalSteps,
}) => {
  const getActionBadge = () => {
    const act = (explanation.action || '').toLowerCase();
    if (act.includes('match_found')) {
      return {
        label: 'MATCH FOUND',
        icon: ShieldCheck,
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      };
    }
    if (act.includes('match') && !act.includes('mismatch')) {
      return {
        label: 'CHAR MATCH',
        icon: CheckCircle2,
        badgeClass: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
      };
    }
    if (act.includes('mismatch') || act.includes('collision')) {
      return {
        label: act.includes('collision') ? 'HASH COLLISION' : 'MISMATCH',
        icon: XCircle,
        badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      };
    }
    if (act.includes('shift') || act.includes('advance')) {
      return {
        label: 'WINDOW SHIFT',
        icon: ArrowRight,
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      };
    }
    if (act.includes('hash')) {
      return {
        label: 'HASH EVALUATION',
        icon: Activity,
        badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      };
    }
    return {
      label: (explanation.action || 'STEP').toUpperCase().replace(/_/g, ' '),
      icon: Sparkles,
      badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    };
  };

  const badge = getActionBadge();
  const BadgeIcon = badge.icon;

  const levelTag = {
    beginner: { text: 'Intuitive Mode', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/40' },
    intermediate: { text: 'DAA Reasoning', color: 'text-indigo-400 bg-indigo-950/60 border-indigo-800/40' },
    expert: { text: 'Asymptotic Analysis', color: 'text-purple-400 bg-purple-950/60 border-purple-800/40' },
  }[level];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-slate-950/90 border border-slate-800 p-5 shadow-xl space-y-3">
      {/* Decorative ambient glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

      {/* Header bar with badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${badge.badgeClass}`}
          >
            <BadgeIcon className="w-3.5 h-3.5" />
            {badge.label}
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono border ${levelTag.color}`}
          >
            {levelTag.text}
          </span>
        </div>

        {typeof stepIndex === 'number' && typeof totalSteps === 'number' && totalSteps > 0 && (
          <span className="text-xs font-mono text-slate-400">
            Step <strong className="text-white">{stepIndex + 1}</strong> of{' '}
            <strong className="text-slate-300">{totalSteps}</strong>
          </span>
        )}
      </div>

      {/* Main explanation body */}
      <div className="space-y-2">
        <h4 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          {explanation.title}
        </h4>
        <p className="text-sm text-slate-300 leading-relaxed font-sans">
          {explanation.explanation}
        </p>
      </div>
    </div>
  );
};
