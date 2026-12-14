import { Children, cloneElement, isValidElement, useEffect, useMemo } from 'react';
import { useAnimationsEnabled, usePageVisible } from '../../utils/useAnimations';

/**
 * Layered decorative scene: soft gradient glow orbs, floating suit symbols and a light sweep.
 * Only transform/opacity animate. The `bg-scene--animated` class (which carries every animation)
 * is present only when Settings > Animations is on, motion is not reduced and the tab is visible.
 */
export function AnimatedBackground({ variant = 'home' }) {
  const enabled = useAnimationsEnabled();
  const visible = usePageVisible();
  const suits = useMemo(
    () => ['\u2660', '\u2665', '\u2666', '\u2663', '\u2660', '\u2665', '\u2666', '\u2663'].map((s, i) => ({ s, left: 6 + ((i * 37) % 88), size: 22 + ((i * 11) % 26), delay: -i * 2.3, dur: 16 + (i % 4) * 4 })),
    []
  );
  const cls = ['bg-scene', `bg-scene--${variant}`];
  if (enabled) cls.push('bg-scene--animated');
  if (enabled && !visible) cls.push('bg-scene--paused');
  return (
    <div className={cls.join(' ')} aria-hidden="true" data-testid="bg-scene">
      <span className="bg-scene__orb bg-scene__orb--a" />
      <span className="bg-scene__orb bg-scene__orb--b" />
      <span className="bg-scene__orb bg-scene__orb--c" />
      {suits.map((x, i) => (
        <span key={i} className="bg-scene__suit" style={{ left: `${x.left}%`, fontSize: x.size, animationDelay: `${x.delay}s`, animationDuration: `${x.dur}s` }}>{x.s}</span>
      ))}
      <span className="bg-scene__sweep" />
    </div>
  );
}

/** Fade/slide wrapper for route content: re-triggers on every key change. */
export function PageTransition({ pageKey, children }) {
  const enabled = useAnimationsEnabled();
  return <div key={pageKey} className={enabled ? 'page-enter' : undefined}>{children}</div>;
}

/** Staggered entrance for list children: sets --i so CSS can delay each item. */
export function Stagger({ children, as: Tag = 'div', className = '', step = 45 }) {
  const enabled = useAnimationsEnabled();
  return (
    <Tag className={`${className} ${enabled ? 'stagger' : ''}`.trim()}>
      {Children.toArray(children).map((c, i) => (isValidElement(c) ? cloneElement(c, { style: { ...(c.props.style || {}), '--i': i, '--step': `${step}ms` } }) : c))}
    </Tag>
  );
}

/** Confetti burst (level-up, winner). Decorative only. */
export function Confetti({ count = 36, active = true }) {
  const enabled = useAnimationsEnabled();
  const bits = useMemo(
    () => Array.from({ length: count }).map((_, i) => ({ id: i, x: ((i * 53) % 100) - 50, d: (i % 9) * 60, r: (i * 47) % 360, c: ['#f7d77a', '#3ec28f', '#6c8cff', '#e5484d', '#c084fc'][i % 5] })),
    [count]
  );
  if (!active || !enabled) return null;
  return (
    <div className="confetti" aria-hidden="true" data-testid="confetti">
      {bits.map((b) => (
        <span key={b.id} className="confetti__bit" style={{ '--x': `${b.x}vw`, '--r': `${b.r}deg`, background: b.c, animationDelay: `${b.d}ms` }} />
      ))}
    </div>
  );
}

/** Click ripple for any .btn / .tile: one delegated listener, no per-button state. */
export function RippleHost() {
  const enabled = useAnimationsEnabled();
  useEffect(() => {
    if (!enabled) return undefined;
    const on = (e) => {
      const el = e.target.closest && e.target.closest('.btn, .tile');
      if (!el || el.disabled) return;
      const r = el.getBoundingClientRect();
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.left = `${e.clientX - r.left}px`;
      dot.style.top = `${e.clientY - r.top}px`;
      el.appendChild(dot);
      setTimeout(() => dot.remove(), 600);
    };
    document.addEventListener('pointerdown', on);
    return () => document.removeEventListener('pointerdown', on);
  }, [enabled]);
  return null;
}

/** Mirrors the animation state on <html> so CSS can switch loops off globally. */
export function AnimationsApplier() {
  const enabled = useAnimationsEnabled();
  const visible = usePageVisible();
  useEffect(() => {
    const el = document.documentElement;
    el.setAttribute('data-anim', enabled ? 'on' : 'off');
    el.toggleAttribute('data-anim-paused', !visible);
  }, [enabled, visible]);
  return null;
}

/** Shimmering placeholder block. */
export function Skeleton({ h = 16, w = '100%', r = 8 }) {
  return <span className="skeleton" style={{ display: 'block', height: h, width: w, borderRadius: r }} aria-hidden="true" />;
}
