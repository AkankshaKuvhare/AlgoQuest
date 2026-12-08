import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { AlgorithmExecutionResult, AlgorithmStep } from '../../types';
import { LiveMetrics } from '../../utils/telemetry';
import {
  CheckCircle2,
  XCircle,
  Activity,
  ArrowRight,
  Code2,
  AlertCircle,
  Target,
  Flag,
  Info,
  Shuffle,
} from 'lucide-react';

interface RenderContext {
  step: AlgorithmStep;
  text: string;
  pattern: string;
  liveMetrics: LiveMetrics;
  executionResult: AlgorithmExecutionResult | null;
}

interface ActionDescriptor {
  label: string;
  summary: (ctx: RenderContext) => string;
  renderBody: (ctx: RenderContext) => React.ReactNode;
}

const ACTION_LABELS: Record<string, string> = {
  compare_match: 'Character Match',
  compare_mismatch: 'Character Mismatch',
  char_verify_match: 'Verify Match',
  char_verify_mismatch: 'Verify Mismatch',
  align_window: 'Align Pattern Window',
  shift_window: 'Window Shift',
  bad_character_shift: 'Bad Character Shift',
  post_match_shift: 'Post-Match Jump',
  advance_text: 'Advance Text Pointer',
  lps_shift: 'LPS Fallback Jump',
  lps_construct: 'LPS Construction',
  rolling_hash_update: 'Rolling Hash Update',
  init_hashes: 'Initialize Hashes',
  hash_check: 'Hash Verification',
  collision_detected: 'Hash Collision (Spurious Hit)',
  match_found: 'Pattern Found',
  search_finished: 'Search Complete',
  edge_case: 'Edge Case',
};

function formatActionLabel(action: string): string {
  if (ACTION_LABELS[action]) return ACTION_LABELS[action];
  return action ? action.replace(/_/g, ' ').toUpperCase() : 'UNKNOWN ACTION';
}

function getMetadataEntries(step: AlgorithmStep): [string, unknown][] {
  const algoMeta = step.algorithmMetadata ?? {};
  if (Object.keys(algoMeta).length > 0) {
    return Object.entries(algoMeta);
  }
  return Object.entries(step.metadata ?? {});
}

function renderComparisonBody({ step, text, pattern }: RenderContext): React.ReactNode {
  const charText =
    step.textChar ??
    (step.textIndex >= 0 && step.textIndex < text.length ? text[step.textIndex] : '?');
  const charPattern =
    step.patternChar ??
    (step.patternIndex >= 0 && step.patternIndex < pattern.length ? pattern[step.patternIndex] : '?');
  const isMatch = step.matched;

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col items-center">
        <span className="text-[10px] text-slate-500 font-mono mb-1">
          T[{step.textIndex}]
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

      <div className="flex flex-col items-center justify-center px-1">
        {isMatch === true ? (
          <div className="flex flex-col items-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6 animate-pulse" />
            <span className="font-mono font-bold text-lg">==</span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-rose-400">
            <XCircle className="w-6 h-6 animate-pulse" />
            <span className="font-mono font-bold text-lg">!=</span>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center">
        <span className="text-[10px] text-slate-500 font-mono mb-1">
          P[{step.patternIndex}]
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
  );
}

function renderAlignmentBody({ step }: RenderContext): React.ReactNode {
  const start = step.windowStart ?? step.shiftTo ?? step.textIndex;
  const end = step.windowEnd ?? start;
  const hasShiftTransition = step.shiftFrom !== null && step.shiftTo !== null;

  return (
    <div className="w-full flex flex-col items-center gap-2 text-center">
      <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
        <ArrowRight className="w-4 h-4 text-amber-400" />
        <span>Pattern window moved.</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
          Current alignment:{' '}
          <strong className="text-amber-300">
            [{start} ... {end}]
          </strong>
        </span>
        {hasShiftTransition && (
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
            Shift: {step.shiftFrom} → {step.shiftTo}
          </span>
        )}
      </div>
    </div>
  );
}

function renderLpsBody({ step }: RenderContext): React.ReactNode {
  const meta = step.algorithmMetadata ?? {};
  const prevIdx = meta.from_j ?? meta.previous_index ?? '-';
  const nextIdx = meta.to_j ?? meta.lps_value ?? step.patternIndex;
  const isConstruct = step.action === 'lps_construct';

  return (
    <div className="w-full space-y-2 text-center">
      <div className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300">
        <Shuffle className="w-4 h-4 text-indigo-400" />
        <span>{isConstruct ? 'LPS construction' : 'LPS fallback'}</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
          Previous index: <strong className="text-slate-200">{String(prevIdx)}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
          New index: <strong className="text-amber-300">{String(nextIdx)}</strong>
        </span>
      </div>
      <p className="text-xs font-mono text-slate-400 line-clamp-2">{step.description}</p>
    </div>
  );
}

function renderRollingHashBody({ step }: RenderContext): React.ReactNode {
  const meta = step.algorithmMetadata ?? {};
  const isInit = step.action === 'init_hashes';

  if (isInit) {
    return (
      <div className="w-full space-y-2 text-center">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300">
          <Code2 className="w-4 h-4 text-cyan-400" />
          <span>Initial hashes computed.</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
            Pattern hash: <strong className="text-cyan-300">{String(meta.pattern_hash ?? '-')}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
            Window hash:{' '}
            <strong className="text-indigo-300">
              {String(meta.window_hash ?? meta.initial_window_hash ?? '-')}
            </strong>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2 text-center">
      <div className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300">
        <Code2 className="w-4 h-4 text-cyan-400" />
        <span>Window moved</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
          Previous hash: <strong className="text-slate-200">{String(meta.old_hash ?? '-')}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
          New hash: <strong className="text-cyan-300">{String(meta.new_hash ?? '-')}</strong>
        </span>
        {step.windowStart !== null && step.windowEnd !== null && (
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
            Window: [{step.windowStart} ... {step.windowEnd}]
          </span>
        )}
      </div>
    </div>
  );
}

function renderHashCheckBody({ step }: RenderContext): React.ReactNode {
  const meta = step.algorithmMetadata ?? {};
  const hashesMatch = step.matched === true;

  return (
    <div className="w-full space-y-2 text-center">
      <div
        className={`inline-flex items-center gap-2 text-sm font-semibold ${
          hashesMatch ? 'text-emerald-300' : 'text-slate-300'
        }`}
      >
        {hashesMatch ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        ) : (
          <Code2 className="w-4 h-4 text-indigo-400" />
        )}
        <span>{hashesMatch ? 'Hash matched.' : 'Hash values differ.'}</span>
      </div>
      <p className="text-xs font-mono text-slate-400">
        {hashesMatch
          ? 'Character verification begins.'
          : 'Window skipped; no character verification needed.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
          Window hash: <strong className="text-slate-200">{String(meta.window_hash ?? '-')}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
          Pattern hash: <strong className="text-cyan-300">{String(meta.pattern_hash ?? '-')}</strong>
        </span>
      </div>
    </div>
  );
}

function renderCollisionBody({ step }: RenderContext): React.ReactNode {
  const meta = step.algorithmMetadata ?? {};

  return (
    <div className="w-full space-y-2 text-center">
      <div className="inline-flex items-center gap-2 text-sm font-semibold text-rose-300">
        <AlertCircle className="w-4 h-4 text-rose-400" />
        <span>Hash collision detected.</span>
      </div>
      <p className="text-xs font-mono text-slate-400">
        Character comparison required.
        {meta.collision_count !== undefined
          ? ` (Collisions so far: ${String(meta.collision_count)})`
          : ''}
      </p>
    </div>
  );
}

function renderMatchFoundBody({ step, liveMetrics }: RenderContext): React.ReactNode {
  const matchPos = step.matchStart ?? step.textIndex;
  const matchEnd = step.matchEnd;

  return (
    <div className="w-full space-y-2 text-center">
      <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
        <Target className="w-4 h-4 text-emerald-400" />
        <span>Pattern found.</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-emerald-500/30 text-slate-300">
          Match position:{' '}
          <strong className="text-emerald-300">
            {matchEnd !== null && matchEnd !== undefined && matchEnd >= matchPos
              ? `[${matchPos} ... ${matchEnd}]`
              : String(matchPos)}
          </strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
          Total matches: <strong className="text-emerald-400">{liveMetrics.matchesFound}</strong>
        </span>
      </div>
    </div>
  );
}

function renderSearchFinishedBody({
  liveMetrics,
  executionResult,
}: RenderContext): React.ReactNode {
  const totalComparisons = executionResult?.comparisons ?? liveMetrics.comparisons;
  const totalShifts = executionResult?.shifts ?? liveMetrics.shifts;
  const totalMatches = executionResult?.matches.length ?? liveMetrics.matchesFound;

  return (
    <div className="w-full space-y-2 text-center">
      <div className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300">
        <Flag className="w-4 h-4 text-indigo-400" />
        <span>Search complete.</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
          Comparisons: <strong className="text-sky-400">{totalComparisons}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
          Shifts: <strong className="text-amber-400">{totalShifts}</strong>
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
          Matches: <strong className="text-emerald-400">{totalMatches}</strong>
        </span>
      </div>
    </div>
  );
}

function renderFallbackBody({ step }: RenderContext): React.ReactNode {
  const entries = getMetadataEntries(step);

  return (
    <div className="w-full space-y-2 text-center">
      <div className="inline-flex items-center gap-2 text-xs font-mono text-indigo-300">
        <Info className="w-3.5 h-3.5 text-indigo-400" />
        <span>{step.action}</span>
      </div>
      <p className="text-xs font-mono text-slate-300">
        {step.description || `Step executed at text index ${step.textIndex}.`}
      </p>
      {entries.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-mono">
          {entries.map(([key, value]) => (
            <span
              key={key}
              className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400"
            >
              {key}: <strong className="text-slate-200">{String(value)}</strong>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const comparisonDescriptor = (label: string): ActionDescriptor => ({
  label,
  summary: ({ step, text, pattern }) => {
    const charText =
      step.textChar ??
      (step.textIndex >= 0 && step.textIndex < text.length ? text[step.textIndex] : '?');
    const charPattern =
      step.patternChar ??
      (step.patternIndex >= 0 && step.patternIndex < pattern.length
        ? pattern[step.patternIndex]
        : '?');
    return step.matched === true
      ? `Equality verified: '${charText}' matches '${charPattern}'`
      : `Mismatch detected: '${charText}' does not match '${charPattern}'`;
  },
  renderBody: renderComparisonBody,
});

const alignmentDescriptor = (label: string): ActionDescriptor => ({
  label,
  summary: ({ step }) => {
    const start = step.windowStart ?? step.shiftTo ?? step.textIndex;
    const end = step.windowEnd ?? start;
    return `Current alignment: [${start} ... ${end}]`;
  },
  renderBody: renderAlignmentBody,
});

const lpsDescriptor = (label: string): ActionDescriptor => ({
  label,
  summary: ({ step }) => {
    const meta = step.algorithmMetadata ?? {};
    const prevIdx = meta.from_j ?? meta.previous_index ?? '-';
    const nextIdx = meta.to_j ?? meta.lps_value ?? step.patternIndex;
    return `LPS index update: ${String(prevIdx)} → ${String(nextIdx)}`;
  },
  renderBody: renderLpsBody,
});

const ACTION_MAP: Record<string, ActionDescriptor> = {
  compare_match: comparisonDescriptor('Character Match'),
  compare_mismatch: comparisonDescriptor('Character Mismatch'),
  char_verify_match: comparisonDescriptor('Verify Match'),
  char_verify_mismatch: comparisonDescriptor('Verify Mismatch'),
  align_window: alignmentDescriptor('Align Pattern Window'),
  shift_window: alignmentDescriptor('Window Shift'),
  bad_character_shift: alignmentDescriptor('Bad Character Shift'),
  post_match_shift: alignmentDescriptor('Post-Match Jump'),
  advance_text: alignmentDescriptor('Advance Text Pointer'),
  lps_shift: lpsDescriptor('LPS Fallback Jump'),
  lps_construct: lpsDescriptor('LPS Construction'),
  init_hashes: {
    label: 'Initialize Hashes',
    summary: () => 'Initial polynomial hashes computed',
    renderBody: renderRollingHashBody,
  },
  rolling_hash_update: {
    label: 'Rolling Hash Update',
    summary: ({ step }) => {
      const meta = step.algorithmMetadata ?? {};
      return `Hash updated: ${String(meta.old_hash ?? '-')} → ${String(meta.new_hash ?? '-')}`;
    },
    renderBody: renderRollingHashBody,
  },
  hash_check: {
    label: 'Hash Verification',
    summary: ({ step }) =>
      step.matched === true
        ? 'Hash matched — verifying characters'
        : 'Hash mismatch — window skipped',
    renderBody: renderHashCheckBody,
  },
  collision_detected: {
    label: 'Hash Collision (Spurious Hit)',
    summary: () => 'Spurious hit resolved via character comparison',
    renderBody: renderCollisionBody,
  },
  match_found: {
    label: 'Pattern Found',
    summary: ({ step, liveMetrics }) =>
      `Match at index ${step.matchStart ?? step.textIndex} (Total: ${liveMetrics.matchesFound})`,
    renderBody: renderMatchFoundBody,
  },
  search_finished: {
    label: 'Search Complete',
    summary: ({ liveMetrics, executionResult }) =>
      `Completed with ${executionResult?.matches.length ?? liveMetrics.matchesFound} matches`,
    renderBody: renderSearchFinishedBody,
  },
  edge_case: {
    label: 'Edge Case',
    summary: () => 'Execution terminated early on boundary input',
    renderBody: renderFallbackBody,
  },
};

function getActionDescriptor(step: AlgorithmStep): ActionDescriptor {
  if (ACTION_MAP[step.action]) {
    return ACTION_MAP[step.action];
  }
  if (step.comparison) {
    return comparisonDescriptor(formatActionLabel(step.action));
  }
  return {
    label: formatActionLabel(step.action),
    summary: () => formatActionLabel(step.action),
    renderBody: renderFallbackBody,
  };
}

export const ComparisonPanel: React.FC = () => {
  const {
    currentStep,
    text,
    pattern,
    cumulativeMetrics,
    currentStepIndex,
    executionResult,
  } = useVisualizationStore();

  if (!currentStep) {
    return (
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md flex items-center justify-center text-slate-500 text-sm h-36">
        No active comparison step.
      </div>
    );
  }

  const liveMetrics =
    currentStepIndex >= 0 && currentStepIndex < cumulativeMetrics.length
      ? cumulativeMetrics[currentStepIndex]
      : { comparisons: 0, shifts: 0, matchesFound: 0 };

  const ctx: RenderContext = {
    step: currentStep,
    text,
    pattern,
    liveMetrics,
    executionResult,
  };

  const descriptor = getActionDescriptor(currentStep);
  const isMatch = currentStep.matched;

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
          {descriptor.label}
        </span>
      </div>

      {/* Action-Specific Visualizer Display */}
      <div className="flex items-center justify-center gap-4 py-2 min-h-[88px]">
        {descriptor.renderBody(ctx)}
      </div>

      {/* Quick summary statement */}
      <div className="text-center text-xs font-mono text-slate-400 border-t border-slate-800/80 pt-2.5">
        {descriptor.summary(ctx)}
      </div>
    </div>
  );
};
