import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { AlgorithmExecutionResult, AlgorithmStep, ComparisonState, ExplanationLevel } from '../types';
import { algorithmService } from '../services/algorithmService';
import {
  LiveMetrics,
  buildCumulativeMatchIndices,
  buildCumulativeMetrics,
  normalizeTelemetrySteps,
} from '../utils/telemetry';

export interface VisualizationState {
  executionResult: AlgorithmExecutionResult | null;
  steps: AlgorithmStep[];
  cumulativeMatches: ReadonlySet<number>[];
  cumulativeMetrics: LiveMetrics[];
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: number; // 0.25, 0.5, 1, 2, 4, 8
  selectedAlgorithm: string;
  currentComparison: ComparisonState | null;
  animationFinished: boolean;
  text: string;
  pattern: string;
  isLoading: boolean;
  error: string | null;
  explanationLevel: ExplanationLevel;
}

export interface VisualizationContextType extends VisualizationState {
  loadExecution: (result: AlgorithmExecutionResult, text: string, pattern: string) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  nextStep: () => void;
  previousStep: () => void;
  jumpToStep: (index: number) => void;
  setSpeed: (speed: number) => void;
  setAlgorithm: (algorithm: string) => void;
  setExplanationLevel: (level: ExplanationLevel) => void;
  runAndLoad: (text: string, pattern: string, algorithm: string) => Promise<void>;
  currentStep: AlgorithmStep | null;
}

const BASE_STEP_DURATION_MS = 800;

const VisualizationContext = createContext<VisualizationContextType | undefined>(undefined);

export interface VisualizationProviderProps {
  children: ReactNode;
}

export const VisualizationProvider: React.FC<VisualizationProviderProps> = ({ children }) => {
  const [executionResult, setExecutionResult] = useState<AlgorithmExecutionResult | null>(null);
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [cumulativeMatches, setCumulativeMatches] = useState<ReadonlySet<number>[]>([]);
  const [cumulativeMetrics, setCumulativeMetrics] = useState<LiveMetrics[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>('KMP');
  const [animationFinished, setAnimationFinished] = useState<boolean>(false);
  const [text, setText] = useState<string>('');
  const [pattern, setPattern] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('intermediate');

  // Ref to hold the active timer ID and latest async request version
  const timerRef = useRef<number | null>(null);
  const runRequestIdRef = useRef<number>(0);

  // Calculate current comparison state dynamically based on active step
  const currentStep: AlgorithmStep | null =
    steps.length > 0 && currentStepIndex >= 0 && currentStepIndex < steps.length
      ? steps[currentStepIndex]
      : null;

  const currentComparison: ComparisonState | null = useMemo(
    () =>
      currentStep
        ? {
            charText:
              currentStep.textChar ??
              (currentStep.textIndex < text.length ? text[currentStep.textIndex] : ''),
            charPattern:
              currentStep.patternChar ??
              (currentStep.patternIndex < pattern.length
                ? pattern[currentStep.patternIndex]
                : ''),
            isMatch: currentStep.matched,
            textIndex: currentStep.textIndex,
            patternIndex: currentStep.patternIndex,
            action: currentStep.action,
            description: currentStep.description,
          }
        : null,
    [currentStep, text, pattern]
  );

  // Cleanup timer helper
  const clearPlaybackTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const pause = useCallback(() => {
    clearPlaybackTimer();
    setIsPlaying(false);
  }, [clearPlaybackTimer]);

  const play = useCallback(() => {
    if (steps.length === 0) return;

    if (animationFinished || currentStepIndex >= steps.length - 1) {
      setCurrentStepIndex(0);
      setAnimationFinished(false);
    }
    setIsPlaying(true);
  }, [steps.length, animationFinished, currentStepIndex]);

  const reset = useCallback(() => {
    clearPlaybackTimer();
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setAnimationFinished(false);
  }, [clearPlaybackTimer]);

  const nextStep = useCallback(() => {
    if (steps.length === 0) return;
    clearPlaybackTimer();
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
  }, [clearPlaybackTimer, steps.length]);

  const previousStep = useCallback(() => {
    if (steps.length === 0) return;
    clearPlaybackTimer();
    setIsPlaying(false);
    setAnimationFinished(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, [clearPlaybackTimer, steps.length]);

  const jumpToStep = useCallback(
    (index: number) => {
      if (steps.length === 0) return;
      clearPlaybackTimer();
      setIsPlaying(false);
      const clampedIndex = Math.max(0, Math.min(steps.length - 1, index));
      setCurrentStepIndex(clampedIndex);
      setAnimationFinished(clampedIndex >= steps.length - 1);
    },
    [clearPlaybackTimer, steps.length]
  );

  const setSpeed = useCallback((speed: number) => {
    setPlaybackSpeed(speed);
  }, []);

  const setAlgorithm = useCallback((algo: string) => {
    setSelectedAlgorithm(algo);
  }, []);

  const loadExecution = useCallback(
    (result: AlgorithmExecutionResult, srcText: string, srcPattern: string) => {
      clearPlaybackTimer();
      const loadedSteps = normalizeTelemetrySteps(result.steps || [], srcText, srcPattern);
      setExecutionResult({ ...result, steps: loadedSteps });
      setSteps(loadedSteps);
      setCumulativeMatches(buildCumulativeMatchIndices(loadedSteps, srcPattern.length));
      setCumulativeMetrics(buildCumulativeMetrics(loadedSteps, result.algorithm));
      setCurrentStepIndex(0);
      setIsPlaying(false);
      setAnimationFinished(false);
      setText(srcText);
      setPattern(srcPattern);
      setSelectedAlgorithm(result.algorithm);
      setError(null);
    },
    [clearPlaybackTimer]
  );

  const runAndLoad = useCallback(
    async (srcText: string, srcPattern: string, algo: string) => {
      const requestId = ++runRequestIdRef.current;
      setIsLoading(true);
      setError(null);
      clearPlaybackTimer();
      setIsPlaying(false);

      try {
        const result = await algorithmService.runAlgorithm({
          text: srcText,
          pattern: srcPattern,
          algorithm: algo,
        });
        if (runRequestIdRef.current !== requestId) {
          return;
        }
        loadExecution(result, srcText, srcPattern);
      } catch (err) {
        if (runRequestIdRef.current !== requestId) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Execution failed');
      } finally {
        if (runRequestIdRef.current === requestId) {
          setIsLoading(false);
        }
      }
    },
    [clearPlaybackTimer, loadExecution]
  );

  // Playback loop effect (pure step increment; completion handled separately)
  useEffect(() => {
    clearPlaybackTimer();

    if (!isPlaying || steps.length === 0 || currentStepIndex >= steps.length - 1) {
      return;
    }

    const intervalMs = Math.max(20, Math.round(BASE_STEP_DURATION_MS / playbackSpeed));

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
    }, intervalMs);

    return clearPlaybackTimer;
  }, [isPlaying, currentStepIndex, steps.length, playbackSpeed, clearPlaybackTimer]);

  // Keep playback completion state synchronized with currentStepIndex
  useEffect(() => {
    if (steps.length === 0) {
      setAnimationFinished(false);
      return;
    }

    if (currentStepIndex >= steps.length - 1) {
      if (isPlaying) {
        clearPlaybackTimer();
        setIsPlaying(false);
      }
      setAnimationFinished(true);
    } else {
      setAnimationFinished(false);
    }
  }, [currentStepIndex, steps.length, isPlaying, clearPlaybackTimer]);

  // Clean unmount: cancel timer and invalidate any in-flight runAndLoad request
  useEffect(() => {
    return () => {
      runRequestIdRef.current++;
      clearPlaybackTimer();
    };
  }, [clearPlaybackTimer]);

  const value: VisualizationContextType = useMemo(
    () => ({
      executionResult,
      steps,
      cumulativeMatches,
      cumulativeMetrics,
      currentStepIndex,
      isPlaying,
      playbackSpeed,
      selectedAlgorithm,
      currentComparison,
      animationFinished,
      text,
      pattern,
      isLoading,
      error,
      explanationLevel,
      currentStep,
      loadExecution,
      play,
      pause,
      reset,
      nextStep,
      previousStep,
      jumpToStep,
      setSpeed,
      setAlgorithm,
      setExplanationLevel,
      runAndLoad,
    }),
    [
      executionResult,
      steps,
      cumulativeMatches,
      cumulativeMetrics,
      currentStepIndex,
      isPlaying,
      playbackSpeed,
      selectedAlgorithm,
      currentComparison,
      animationFinished,
      text,
      pattern,
      isLoading,
      error,
      explanationLevel,
      currentStep,
      loadExecution,
      play,
      pause,
      reset,
      nextStep,
      previousStep,
      jumpToStep,
      setSpeed,
      setAlgorithm,
      setExplanationLevel,
      runAndLoad,
    ]
  );

  return React.createElement(VisualizationContext.Provider, { value }, children);
};

export const useOptionalVisualizationStore = (): VisualizationContextType | undefined => {
  return useContext(VisualizationContext);
};

export const useVisualizationStore = (): VisualizationContextType => {
  const context = useContext(VisualizationContext);
  if (!context) {
    throw new Error('useVisualizationStore must be used within a VisualizationProvider');
  }
  return context;
};
