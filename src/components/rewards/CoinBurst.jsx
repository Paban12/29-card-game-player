import { useEffect, useMemo } from 'react';
import { CoinIcon } from '../art/Art';

/** Particle burst of coins. Purely decorative; hidden when reduced motion is preferred (CSS). */
export default function CoinBurst({ count = 14, active = true }) {
  const bits = useMemo(
    () => Array.from({ length: count }).map((_, i) => {
      const ang = (i / count) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
      const dist = 70 + (i % 4) * 22;
      return { id: i, x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 30, d: (i % 5) * 40, s: 16 + (i % 3) * 6 };
    }),
    [count]
  );
  if (!active) return null;
  return (
    <div className="coin-burst" aria-hidden="true" data-testid="coin-burst">
      {bits.map((b) => (
        <span key={b.id} className="coin-burst__bit" style={{ '--x': `${b.x}px`, '--y': `${b.y}px`, animationDelay: `${b.d}ms` }}>
          <CoinIcon size={b.s} />
        </span>
      ))}
    </div>
  );
}
export const useEscape = (enabled, fn) => {
  useEffect(() => {
    if (!enabled) return undefined;
    const h = (e) => { if (e.key === 'Escape') fn(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [enabled, fn]);
};
