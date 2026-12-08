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
import {
  AlgorithmExecutionResult,
  BattleAlgorithmKey,
  BattleResultsMap,
  BattleWinner,
  ExplanationLevel,
} from '../types';
import { algorithmService } from '../services/algorithmService';
import { normalizeTelemetrySteps } from '../utils/telemetry';

export interface BattleState {
  battleText: string;
  battlePattern: string;
  algorithmResults: BattleResultsMap;
  isBattleRunning: boolean;
  battleSpeed: number; // 0.25, 0.5, 1, 2, 4
  winner: BattleWinner | null;
  completedAlgorithms: Record<BattleAlgorithmKey, boolean>;
  currentBattleStep: Record<BattleAlgorithmKey, number>;
  currentGlobalStep: number;
  maxSteps: number;
  isLoading: boolean;
  error: string | null;
  selectedBattleAlgorithm: BattleAlgorithmKey;
  explanationLevel: ExplanationLevel;
}

export interface BattleContextType extends BattleState {
  startBattle: (text: string, pattern: string) => Promise<void>;
  resetBattle: () => void;
  setBattleSpeed: (speed: number) => void;
  pauseBattle: () => void;
  resumeBattle: () => void;
  jumpToBattleStep: (globalStep: number) => void;
  stepForward: () => void;
  stepBackward: () => void;
  calculateWinner: () => BattleWinner | null;
  setSelectedBattleAlgorithm: (algo: BattleAlgorithmKey) => void;
  setExplanationLevel: (level: ExplanationLevel) => void;
}

const BASE_STEP_DURATION_MS = 600;
const BATTLE_KEYS: readonly BattleAlgorithmKey[] = [
  'naive',
  'kmp',
  'rabin_karp',
  'boyer_moore',
];

const initialResults: BattleResultsMap = {
  naive: null,
  kmp: null,
  rabin_karp: null,
  boyer_moore: null,
};

const initialSteps: Record<BattleAlgorithmKey, number> = {
  naive: 0,
  kmp: 0,
  rabin_karp: 0,
  boyer_moore: 0,
};

const initialCompleted: Record<BattleAlgorithmKey, boolean> = {
  naive: false,
  kmp: false,
  rabin_karp: false,
  boyer_moore: false,
};

function deriveBattleProgress(
  globalStep: number,
  results: BattleResultsMap
): {
  steps: Record<BattleAlgorithmKey, number>;
  completed: Record<BattleAlgorithmKey, boolean>;
  allCompleted: boolean;
} {
  const steps: Record<BattleAlgorithmKey, number> = { ...initialSteps };
  const completed: Record<BattleAlgorithmKey, boolean> = { ...initialCompleted };
  let presentCount = 0;
  let completedCount = 0;

  for (const key of BATTLE_KEYS) {
    const res = results[key];
    if (res && res.steps.length > 0) {
      presentCount++;
      const lastIndex = res.steps.length - 1;
      const algoStep = Math.max(0, Math.min(globalStep, lastIndex));
      steps[key] = algoStep;
      const isDone = algoStep >= lastIndex;
      completed[key] = isDone;
      if (isDone) completedCount++;
    }
  }

  return {
    steps,
    completed,
    allCompleted: presentCount > 0 && completedCount === presentCount,
  };
}

function computeDeterministicWinner(results: BattleResultsMap): BattleWinner | null {
  const algos: { key: BattleAlgorithmKey; result: AlgorithmExecutionResult }[] = [];

  for (const key of BATTLE_KEYS) {
    const res = results[key];
    if (res) algos.push({ key, result: res });
  }

  if (algos.length === 0) return null;

  // Deterministic total ordering:
  // 1. Lowest execution time
  // 2. Lowest comparisons
  // 3. Lowest shifts
  // 4. Alphabetical algorithm name
  algos.sort((a, b) => {
    if (a.result.execution_time !== b.result.execution_time) {
      return a.result.execution_time - b.result.execution_time;
    }
    if (a.result.comparisons !== b.result.comparisons) {
      return a.result.comparisons - b.result.comparisons;
    }
    if (a.result.shifts !== b.result.shifts) {
      return a.result.shifts - b.result.shifts;
    }
    return a.result.algorithm.localeCompare(b.result.algorithm);
  });

  const top = algos[0];
  const second = algos[1];

  let reason = `${top.result.algorithm} wins with lowest execution time (${top.result.execution_time.toFixed(4)} ms)`;
  if (second && top.result.execution_time === second.result.execution_time) {
    if (top.result.comparisons !== second.result.comparisons) {
      reason = `${top.result.algorithm} wins tie-breaker with fewer comparisons (${top.result.comparisons} vs ${second.result.comparisons})`;
    } else if (top.result.shifts !== second.result.shifts) {
      reason = `${top.result.algorithm} wins tie-breaker with fewer shifts (${top.result.shifts} vs ${second.result.shifts})`;
    } else {
      reason = `${top.result.algorithm} wins deterministic alphabetical tie-breaker`;
    }
  } else if (top.result.comparisons < (second?.result.comparisons ?? Infinity)) {
    reason = `${top.result.algorithm} wins with lowest execution time (${top.result.execution_time.toFixed(4)} ms) and fewer comparisons (${top.result.comparisons})`;
  }

  return {
    algorithm: top.result.algorithm,
    key: top.key,
    reason,
    executionTime: top.result.execution_time,
    comparisons: top.result.comparisons,
  };
}

const BattleContext = createContext<BattleContextType | undefined>(undefined);

export interface BattleProviderProps {
  children: ReactNode;
}

export const BattleProvider: React.FC<BattleProviderProps> = ({ children }) => {
  const [battleText, setBattleText] = useState<string>('ABABDABACDABABCABAB');
  const [battlePattern, setBattlePattern] = useState<string>('ABABCABAB');
  const [algorithmResults, setAlgorithmResults] = useState<BattleResultsMap>(initialResults);
  const [isBattleRunning, setIsBattleRunning] = useState<boolean>(false);
  const [battleSpeed, setBattleSpeedState] = useState<number>(1);
  const [winner, setWinner] = useState<BattleWinner | null>(null);
  const [currentGlobalStep, setCurrentGlobalStep] = useState<number>(0);
  const [maxSteps, setMaxSteps] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedBattleAlgorithm, setSelectedBattleAlgorithm] = useState<BattleAlgorithmKey>('kmp');
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('intermediate');

  const timerRef = useRef<number | null>(null);
  const battleRequestIdRef = useRef<number>(0);
  const winnerCacheRef = useRef<BattleWinner | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const {
    steps: currentBattleStep,
    completed: completedAlgorithms,
    allCompleted,
  } = useMemo(
    () => deriveBattleProgress(currentGlobalStep, algorithmResults),
    [currentGlobalStep, algorithmResults]
  );

  const calculateWinner = useCallback((): BattleWinner | null => {
    if (winnerCacheRef.current) {
      return winnerCacheRef.current;
    }
    if (!allCompleted) {
      return null;
    }
    const calculated = computeDeterministicWinner(algorithmResults);
    if (calculated) {
      winnerCacheRef.current = calculated;
      setWinner(calculated);
    }
    return calculated;
  }, [allCompleted, algorithmResults]);

  const pauseBattle = useCallback(() => {
    clearTimer();
    setIsBattleRunning(false);
  }, [clearTimer]);

  const resumeBattle = useCallback(() => {
    if (maxSteps === 0 || isBattleRunning) return;
    if (currentGlobalStep >= maxSteps) {
      setCurrentGlobalStep(0);
    }
    setIsBattleRunning(true);
  }, [maxSteps, isBattleRunning, currentGlobalStep]);

  const resetBattle = useCallback(() => {
    clearTimer();
    setIsBattleRunning(false);
    setCurrentGlobalStep(0);
  }, [clearTimer]);

  const setBattleSpeed = useCallback((speed: number) => {
    setBattleSpeedState(speed);
  }, []);

  const jumpToBattleStep = useCallback(
    (targetGlobalStep: number) => {
      clearTimer();
      setIsBattleRunning(false);
      const clampedGlobal = Math.max(0, Math.min(maxSteps, targetGlobalStep));
      setCurrentGlobalStep(clampedGlobal);
    },
    [clearTimer, maxSteps]
  );

  const stepForward = useCallback(() => {
    if (maxSteps === 0 || currentGlobalStep >= maxSteps) return;
    jumpToBattleStep(currentGlobalStep + 1);
  }, [maxSteps, currentGlobalStep, jumpToBattleStep]);

  const stepBackward = useCallback(() => {
    if (maxSteps === 0 || currentGlobalStep <= 0) return;
    jumpToBattleStep(currentGlobalStep - 1);
  }, [maxSteps, currentGlobalStep, jumpToBattleStep]);

  const startBattle = useCallback(
    async (text: string, pattern: string) => {
      const requestId = ++battleRequestIdRef.current;

      clearTimer();
      setIsBattleRunning(false);
      setIsLoading(true);
      setError(null);
      setWinner(null);
      winnerCacheRef.current = null;
      setAlgorithmResults(initialResults);
      setMaxSteps(0);
      setCurrentGlobalStep(0);
      setBattleText(text);
      setBattlePattern(pattern);

      try {
        // Execute all 4 algorithms in parallel through the backend API
        const [naiveRes, kmpRes, rabinRes, boyerRes] = await Promise.all([
          algorithmService.runAlgorithm({ text, pattern, algorithm: 'Naive' }),
          algorithmService.runAlgorithm({ text, pattern, algorithm: 'KMP' }),
          algorithmService.runAlgorithm({ text, pattern, algorithm: 'Rabin-Karp' }),
          algorithmService.runAlgorithm({ text, pattern, algorithm: 'Boyer-Moore' }),
        ]);

        // Discard stale responses if a newer battle was initiated while waiting
        if (battleRequestIdRef.current !== requestId) {
          return;
        }

        const results: BattleResultsMap = {
          naive: { ...naiveRes, steps: normalizeTelemetrySteps(naiveRes.steps, text, pattern) },
          kmp: { ...kmpRes, steps: normalizeTelemetrySteps(kmpRes.steps, text, pattern) },
          rabin_karp: { ...rabinRes, steps: normalizeTelemetrySteps(rabinRes.steps, text, pattern) },
          boyer_moore: { ...boyerRes, steps: normalizeTelemetrySteps(boyerRes.steps, text, pattern) },
        };

        const longestStepCount = Math.max(
          results.naive?.steps.length ?? 0,
          results.kmp?.steps.length ?? 0,
          results.rabin_karp?.steps.length ?? 0,
          results.boyer_moore?.steps.length ?? 0
        );
        const calculatedMax = Math.max(0, longestStepCount - 1);

        setAlgorithmResults(results);
        setMaxSteps(calculatedMax);
        setCurrentGlobalStep(0);

        if (calculatedMax === 0) {
          const immediateWinner = computeDeterministicWinner(results);
          winnerCacheRef.current = immediateWinner;
          setWinner(immediateWinner);
          setIsBattleRunning(false);
        } else {
          setIsBattleRunning(true);
        }
      } catch (err) {
        if (battleRequestIdRef.current !== requestId) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Battle initialization failed');
        setIsBattleRunning(false);
      } finally {
        if (battleRequestIdRef.current === requestId) {
          setIsLoading(false);
        }
      }
    },
    [clearTimer]
  );

  // Single-timer playback loop (pure functional increment, no nested setState)
  useEffect(() => {
    clearTimer();

    if (!isBattleRunning || maxSteps === 0 || currentGlobalStep >= maxSteps) {
      return;
    }

    const intervalMs = Math.max(30, Math.round(BASE_STEP_DURATION_MS / battleSpeed));

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCurrentGlobalStep((prev) => Math.min(maxSteps, prev + 1));
    }, intervalMs);

    return clearTimer;
  }, [isBattleRunning, currentGlobalStep, maxSteps, battleSpeed, clearTimer]);

  // Stop playback and compute winner exactly once when all algorithms finish
  useEffect(() => {
    if (!allCompleted) return;

    if (isBattleRunning) {
      clearTimer();
      setIsBattleRunning(false);
    }

    if (!winnerCacheRef.current) {
      const calculated = computeDeterministicWinner(algorithmResults);
      if (calculated) {
        winnerCacheRef.current = calculated;
        setWinner(calculated);
      }
    }
  }, [allCompleted, isBattleRunning, algorithmResults, clearTimer]);

  // Clean up timer and invalidate any in-flight startBattle on unmount
  useEffect(() => {
    return () => {
      battleRequestIdRef.current++;
      clearTimer();
    };
  }, [clearTimer]);

  const value: BattleContextType = useMemo(
    () => ({
      battleText,
      battlePattern,
      algorithmResults,
      isBattleRunning,
      battleSpeed,
      winner,
      completedAlgorithms,
      currentBattleStep,
      currentGlobalStep,
      maxSteps,
      isLoading,
      error,
      selectedBattleAlgorithm,
      explanationLevel,
      startBattle,
      resetBattle,
      setBattleSpeed,
      pauseBattle,
      resumeBattle,
      jumpToBattleStep,
      stepForward,
      stepBackward,
      calculateWinner,
      setSelectedBattleAlgorithm,
      setExplanationLevel,
    }),
    [
      battleText,
      battlePattern,
      algorithmResults,
      isBattleRunning,
      battleSpeed,
      winner,
      completedAlgorithms,
      currentBattleStep,
      currentGlobalStep,
      maxSteps,
      isLoading,
      error,
      selectedBattleAlgorithm,
      explanationLevel,
      startBattle,
      resetBattle,
      setBattleSpeed,
      pauseBattle,
      resumeBattle,
      jumpToBattleStep,
      stepForward,
      stepBackward,
      calculateWinner,
    ]
  );

  return React.createElement(BattleContext.Provider, { value }, children);
};

export const useBattleStore = (): BattleContextType => {
  const context = useContext(BattleContext);
  if (!context) {
    throw new Error('useBattleStore must be used within a BattleProvider');
  }
  return context;
};
