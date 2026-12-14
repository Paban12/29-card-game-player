import { useCallback, useEffect, useRef, useState } from 'react';

/** Whole seconds left until `deadline` (ISO string / ms), or null when there is no usable deadline. */
export function secondsUntil(deadline, now = Date.now()) {
  if (!deadline) return null;
  const t = new Date(deadline).getTime();
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.ceil((t - now) / 1000));
}

/** Ring colour step: green while plenty of time is left, amber below 50 %, red below 25 %. */
export function ringTone(left, total) {
  if (left === null || left === undefined) return 'green';
  const frac = total > 0 ? left / total : 0;
  if (frac <= 0.25 || left <= 5) return 'red';
  if (frac <= 0.5) return 'amber';
  return 'green';
}

/** Ticking countdown. `total` is the seconds that were left when the deadline first appeared. */
export default function useCountdown(deadline, enabled = true) {
  const calc = useCallback(() => (enabled ? secondsUntil(deadline) : null), [deadline, enabled]);
  const [left, setLeft] = useState(calc);
  const total = useRef(Math.max(1, calc() || 1));
  useEffect(() => {
    const first = calc();
    total.current = Math.max(1, first || 1);
    setLeft(first);
    if (first === null) return undefined;
    const id = setInterval(() => setLeft(calc()), 250);
    return () => clearInterval(id);
  }, [calc]);
  return { left, total: total.current };
}
