import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Animates a displayed integer toward `value` (jumps straight there when reduced motion is preferred). */
export default function useCountUp(value, duration = 700) {
  const [shown, setShown] = useState(value ?? 0);
  const from = useRef(value ?? 0);
  const raf = useRef(0);
  useEffect(() => {
    if (typeof value !== 'number') return undefined;
    if (prefersReducedMotion() || from.current === value) {
      from.current = value;
      setShown(value);
      return undefined;
    }
    const start = Date.now();
    const a = from.current;
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - (1 - p) ** 3;
      const v = Math.round(a + (value - a) * eased);
      from.current = v;
      setShown(v);
      if (p < 1) raf.current = setTimeout(tick, 16);
    };
    tick();
    return () => clearTimeout(raf.current);
  }, [value, duration]);
  return shown;
}
