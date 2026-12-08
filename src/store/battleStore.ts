import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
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
  const [completedAlgorithms, setCompletedAlgorithms] = useState<Record<BattleAlgorithmKey, boolean>>(initialCompleted);
  const [currentBattleStep, setCurrentBattleStep] = useState<Record<BattleAlgorithmKey, number>>(initialSteps);
  const [currentGlobalStep, setCurrentGlobalStep] = useState<number>(0);
  const [maxSteps, setMaxSteps] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedBattleAlgorithm, setSelectedBattleAlgorithm] = useState<BattleAlgorithmKey>('kmp');
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('intermediate');

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const calculateWinner = useCallback((): BattleWinner | null => {
    const algos: { key: BattleAlgorithmKey; result: AlgorithmExecutionResult }[] = [];

    if (algorithmResults.naive) algos.push({ key: 'naive', result: algorithmResults.naive });
    if (algorithmResults.kmp) algos.push({ key: 'kmp', result: algorithmResults.kmp });
    if (algorithmResults.rabin_karp) algos.push({ key: 'rabin_karp', result: algorithmResults.rabin_karp });
    if (algorithmResults.boyer_moore) algos.push({ key: 'boyer_moore', result: algorithmResults.boyer_moore });

    if (algos.length === 0) return null;

    // Sort criteria:
    // 1. Lowest execution time
    // 2. Lowest character comparisons
    algos.sort((a, b) => {
      if (Math.abs(a.result.execution_time - b.result.execution_time) > 0.0001) {
        return a.result.execution_time - b.result.execution_time;
      }
      return a.result.comparisons - b.result.comparisons;
    });

    const top = algos[0];
    const second = algos[1];

    let reason = `${top.result.algorithm} wins with lowest execution time (${top.result.execution_time.toFixed(4)} ms)`;
    if (second && Math.abs(top.result.execution_time - second.result.execution_time) <= 0.0001) {
      reason = `${top.result.algorithm} wins with minimum comparisons (${top.result.comparisons} vs ${second.result.comparisons})`;
    } else if (top.result.comparisons < (second?.result.comparisons ?? Infinity)) {
      reason = `${top.result.algorithm} wins with lowest execution time (${top.result.execution_time.toFixed(4)} ms) and fewer comparisons (${top.result.comparisons})`;
    }

    const calculated: BattleWinner = {
      algorithm: top.result.algorithm,
      key: top.key,
      reason,
      executionTime: top.result.execution_time,
      comparisons: top.result.comparisons,
    };

    setWinner(calculated);
    return calculated;
  }, [algorithmResults]);

  const pauseBattle = useCallback(() => {
    clearTimer();
    setIsBattleRunning(false);
  }, [clearTimer]);

  const resumeBattle = useCallback(() => {
    if (maxSteps === 0) return;
    if (currentGlobalStep >= maxSteps) {
      setCurrentGlobalStep(0);
      setCurrentBattleStep(initialSteps);
      setCompletedAlgorithms(initialCompleted);
      setWinner(null);
    }
    setIsBattleRunning(true);
  }, [maxSteps, currentGlobalStep]);

  const resetBattle = useCallback(() => {
    clearTimer();
    setIsBattleRunning(false);
    setCurrentGlobalStep(0);
    setCurrentBattleStep(initialSteps);
    setCompletedAlgorithms(initialCompleted);
    setWinner(null);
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

      const nextSteps: Record<BattleAlgorithmKey, number> = { ...initialSteps };
      const nextCompleted: Record<BattleAlgorithmKey, boolean> = { ...initialCompleted };

      (['naive', 'kmp', 'rabin_karp', 'boyer_moore'] as BattleAlgorithmKey[]).forEach((key) => {
        const res = algorithmResults[key];
        if (res && res.steps.length > 0) {
          const algoStep = Math.min(clampedGlobal, res.steps.length - 1);
          nextSteps[key] = algoStep;
          nextCompleted[key] = algoStep >= res.steps.length - 1;
        }
      });

      setCurrentBattleStep(nextSteps);
      setCompletedAlgorithms(nextCompleted);

      if (clampedGlobal >= maxSteps && maxSteps > 0) {
        calculateWinner();
      } else {
        setWinner(null);
      }
    },
    [clearTimer, maxSteps, algorithmResults, calculateWinner]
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
      setIsLoading(true);
      setError(null);
      clearTimer();
      setWinner(null);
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

        const results: BattleResultsMap = {
          naive: { ...naiveRes, steps: normalizeTelemetrySteps(naiveRes.steps, text, pattern) },
          kmp: { ...kmpRes, steps: normalizeTelemetrySteps(kmpRes.steps, text, pattern) },
          rabin_karp: { ...rabinRes, steps: normalizeTelemetrySteps(rabinRes.steps, text, pattern) },
          boyer_moore: { ...boyerRes, steps: normalizeTelemetrySteps(boyerRes.steps, text, pattern) },
        };

        const calculatedMax = Math.max(
          naiveRes.steps.length,
          kmpRes.steps.length,
          rabinRes.steps.length,
          boyerRes.steps.length
        );

        setAlgorithmResults(results);
        setMaxSteps(calculatedMax);
        setCurrentGlobalStep(0);
        setCurrentBattleStep(initialSteps);
        setCompletedAlgorithms(initialCompleted);
        setIsBattleRunning(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Battle initialization failed');
        setIsBattleRunning(false);
      } finally {
        setIsLoading(false);
      }
    },
    [clearTimer]
  );

  // Playback timer loop
  useEffect(() => {
    if (!isBattleRunning) {
      clearTimer();
      return;
    }

    if (maxSteps > 0 && currentGlobalStep >= maxSteps) {
      setIsBattleRunning(false);
      clearTimer();
      calculateWinner();
      return;
    }

    const intervalMs = Math.max(30, Math.round(BASE_STEP_DURATION_MS / battleSpeed));

    timerRef.current = window.setTimeout(() => {
      setCurrentGlobalStep((prevGlobal) => {
        const nextGlobal = prevGlobal + 1;

        // Advance each algorithm's individual step
        setCurrentBattleStep((prevSteps) => {
          const updatedSteps: Record<BattleAlgorithmKey, number> = { ...prevSteps };
          const updatedCompleted: Record<BattleAlgorithmKey, boolean> = { ...completedAlgorithms };

          (['naive', 'kmp', 'rabin_karp', 'boyer_moore'] as BattleAlgorithmKey[]).forEach((key) => {
            const res = algorithmResults[key];
            if (res && res.steps.length > 0) {
              if (prevSteps[key] < res.steps.length - 1) {
                updatedSteps[key] = prevSteps[key] + 1;
              }
              updatedCompleted[key] = updatedSteps[key] >= res.steps.length - 1;
            }
          });

          setCompletedAlgorithms(updatedCompleted);
          return updatedSteps;
        });

        if (nextGlobal >= maxSteps) {
          setIsBattleRunning(false);
          calculateWinner();
        }

        return nextGlobal;
      });
    }, intervalMs);

    return () => {
      clearTimer();
    };
  }, [
    isBattleRunning,
    currentGlobalStep,
    maxSteps,
    battleSpeed,
    algorithmResults,
    completedAlgorithms,
    clearTimer,
    calculateWinner,
  ]);

  // Clean unmount
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  const value: BattleContextType = {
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
  };

  return React.createElement(BattleContext.Provider, { value }, children);
};

export const useBattleStore = (): BattleContextType => {
  const context = useContext(BattleContext);
  if (!context) {
    throw new Error('useBattleStore must be used within a BattleProvider');
  }
  return context;
};
