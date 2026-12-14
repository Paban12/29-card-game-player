import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { prefersReducedMotion } from './useCountUp';

const reducedQuery = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);

/** Tracks the OS reduced-motion preference. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion());
  useEffect(() => {
    const q = reducedQuery();
    if (!q || !q.addEventListener) return undefined;
    const on = () => setReduced(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** True while the document is visible (animation loops pause when the tab is hidden). */
export function usePageVisible() {
  const [visible, setVisible] = useState(typeof document === 'undefined' ? true : !document.hidden);
  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return visible;
}

/** Animations run only when the user setting is on and the OS does not ask for reduced motion. */
export function useAnimationsEnabled() {
  const on = useSelector((s) => s.settings?.animations !== false);
  const reduced = useReducedMotion();
  return on && !reduced;
}
