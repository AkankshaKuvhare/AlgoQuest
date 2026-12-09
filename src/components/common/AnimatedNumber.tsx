import React, { useEffect, useRef, useState } from 'react';

export interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  durationMs?: number;
  formatLocale?: boolean;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  durationMs = 180,
  formatLocale = false,
  className = '',
}) => {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const currentRef = useRef<number>(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || currentRef.current === value || durationMs <= 0) {
      currentRef.current = value;
      setDisplayValue(value);
      return;
    }

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const startValue = currentRef.current;
    const delta = value - startValue;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = startValue + delta * eased;

      currentRef.current = nextValue;
      setDisplayValue(nextValue);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        currentRef.current = value;
        setDisplayValue(value);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, durationMs]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : formatLocale
      ? Math.round(displayValue).toLocaleString()
      : String(Math.round(displayValue));

  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
};
