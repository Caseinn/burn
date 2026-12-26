import { useEffect, useRef, useState } from 'react';

/**
 * Animates a number from zero to its target value on mount and when the target changes.
 *
 * @param target - Final numeric value.
 * @param duration - Animation length in milliseconds.
 * @returns The current animated value.
 */
export function useCountUp(target: number, duration = 1000): number {
  const [value, setValue] = useState(target);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || duration <= 0) {
      setValue(target);
      return;
    }

    let start: number | null = null;
    const tick = (time: number): void => {
      if (start === null) start = time;
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(target * eased);
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration]);

  return value;
}
