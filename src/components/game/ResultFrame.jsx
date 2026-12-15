import { useLayoutEffect, useRef, useState } from 'react';

/** Full-height result frame that leaves the top bar and bottom nav visible (their heights are measured). */
export default function ResultFrame({ won, children }) {
  const ref = useRef(null);
  const [inset, setInset] = useState({ top: 0, bottom: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const t = document.querySelector('.topbar')?.getBoundingClientRect();
      const b = document.querySelector('.bottom-nav')?.getBoundingClientRect();
      setInset({ top: t ? Math.max(0, Math.round(t.bottom)) : 0, bottom: b ? Math.max(0, Math.round(window.innerHeight - b.top)) : 0 });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return (
    <div ref={ref} className={`gr-page ${won ? 'gr-page--win' : ''}`} data-testid="result-page" style={{ top: inset.top, bottom: inset.bottom }}>
      <svg className="gr-wave" viewBox="0 0 360 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 40 C60 10 120 55 190 32 S320 10 360 28" fill="none" stroke="url(#grGold)" strokeWidth="2.5" />
        <path d="M0 50 C70 25 140 60 200 44 S320 30 360 44 V60 H0Z" fill="rgba(229,185,74,0.10)" />
      </svg>
      {children}
    </div>
  );
}
