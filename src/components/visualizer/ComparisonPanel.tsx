import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { CheckCircle2, XCircle, HelpCircle, Activity } from 'lucide-react';

export const ComparisonPanel: React.FC = () => {
  const { currentComparison, currentStep } = useVisualizationStore();

  if (!currentStep) {
    return (
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md flex items-center justify-center text-slate-500 text-sm h-36">
        No active comparison step.
      </div>
    );
  }

  const { charText, charPattern, isMatch, action } = currentComparison || {
    charText: '',
    charPattern: '',
    isMatch: null,
    action: currentStep.action,
  };

  const formatActionName = (act: string): string => {
    switch (act) {
      case 'compare_match':
        return 'Character Match';
      case 'compare_mismatch':
        return 'Character Mismatch';
      case 'match_found':
        return 'Pattern Found';
      case 'shift_window':
        return 'Window Shift';
      case 'lps_shift':
        return 'LPS Fallback Jump';
      case 'advance_text':
        return 'Advance Text Pointer';
      case 'hash_check':
        return 'Hash Verification';
      case 'rolling_hash_update':
        return 'Rolling Hash Update';
      case 'collision_detected':
        return 'Hash Collision (Spurious Hit)';
      case 'align_window':
        return 'Align Pattern Window';
      case 'post_match_shift':
        return 'Post-Match Jump';
      default:
        return act.replace(/_/g, ' ').toUpperCase();
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md flex flex-col justify-between space-y-4">
      {/* Header with Action badge */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-indigo-400" />
          Comparison &amp; Action
        </span>

        <span
          className={`px-2.5 py-1 rounded-full text-xs font-mono font-medium border ${
            isMatch === true
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : isMatch === false
              ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
              : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
          }`}
        >
          {formatActionName(action)}
        </span>
      </div>

      {/* Comparison Visualizer Display */}
      <div className="flex items-center justify-center gap-4 py-2">
        {charText && charPattern ? (
          <div className="flex items-center gap-3">
            {/* Text Character Tile */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-slate-500 font-mono mb-1">
                T[{currentStep.textIndex}]
              </span>
              <div
                className={`w-12 h-14 rounded-xl flex items-center justify-center font-mono text-xl font-bold border shadow-inner ${
                  isMatch === true
                    ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300'
                    : isMatch === false
                    ? 'bg-rose-950/70 border-rose-500 text-rose-300'
                    : 'bg-slate-950 border-slate-700 text-white'
                }`}
              >
                {charText === ' ' ? '␣' : charText}
              </div>
            </div>

            {/* Operator Symbol */}
            <div className="flex flex-col items-center justify-center px-1">
              {isMatch === true ? (
                <div className="flex flex-col items-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6 animate-pulse" />
                  <span className="font-mono font-bold text-lg">==</span>
                </div>
              ) : isMatch === false ? (
                <div className="flex flex-col items-center text-rose-400">
                  <XCircle className="w-6 h-6 animate-pulse" />
                  <span className="font-mono font-bold text-lg">!=</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-indigo-400">
                  <HelpCircle className="w-5 h-5" />
                  <span className="font-mono font-bold text-xs text-slate-400">→</span>
                </div>
              )}
            </div>

            {/* Pattern Character Tile */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-slate-500 font-mono mb-1">
                P[{currentStep.patternIndex}]
              </span>
              <div
                className={`w-12 h-14 rounded-xl flex items-center justify-center font-mono text-xl font-bold border shadow-inner ${
                  isMatch === true
                    ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300'
                    : isMatch === false
                    ? 'bg-rose-950/70 border-rose-500 text-rose-300'
                    : 'bg-slate-950 border-slate-700 text-white'
                }`}
              >
                {charPattern === ' ' ? '␣' : charPattern}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-2 text-slate-400 text-sm font-mono">
            {currentStep.action === 'hash_check'
              ? `Window Hash: ${currentStep.algorithmMetadata?.window_hash ?? '-'} vs Pattern Hash: ${currentStep.algorithmMetadata?.pattern_hash ?? '-'}`
              : currentStep.action === 'rolling_hash_update'
              ? `Rolling Hash Update (${currentStep.algorithmMetadata?.old_hash ?? '-'} → ${currentStep.algorithmMetadata?.new_hash ?? '-'})`
              : currentStep.action === 'align_window'
              ? `Shift to s = ${currentStep.windowStart ?? currentStep.textIndex}`
              : currentStep.description}
          </div>
        )}
      </div>

      {/* Quick summary statement */}
      <div className="text-center text-xs font-mono text-slate-400 border-t border-slate-800/80 pt-2.5">
        {charText && charPattern
          ? isMatch === true
            ? `Equality verified: '${charText}' matches '${charPattern}'`
            : isMatch === false
            ? `Mismatch detected: '${charText}' does not match '${charPattern}'`
            : 'Pointers aligned for execution'
          : formatActionName(action)}
      </div>
    </div>
  );
};
