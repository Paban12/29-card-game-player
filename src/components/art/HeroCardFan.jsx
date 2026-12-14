import { useId } from 'react';

/** The four point cards of 29 (J, 9, A, 10) fanned out. Pure SVG, no image files. */
const CARDS = [
  { rank: 'J', suit: '\u2660', red: false, rot: -24, x: 0 },
  { rank: '9', suit: '\u2665', red: true, rot: -8, x: 1 },
  { rank: 'A', suit: '\u2666', red: true, rot: 8, x: 2 },
  { rank: '10', suit: '\u2663', red: false, rot: 24, x: 3 },
];

export default function HeroCardFan({ width = 168, className = 'nx-hero__fan' }) {
  const id = useId().replace(/:/g, '');
  const W = 56; const H = 80; const R = 6;
  return (
    // Wide viewBox so the outer rotated cards are never cut on the left or right.
    <svg className={className} viewBox="-34 -6 288 126" width={width} height={(width * 126) / 288} role="img" aria-label="Jack, nine, ace and ten">
      <defs>
        <linearGradient id={`face-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eef1f4" />
        </linearGradient>
        <linearGradient id={`edge-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe28a" />
          <stop offset="0.5" stopColor="#d8a330" />
          <stop offset="1" stopColor="#fff1b8" />
        </linearGradient>
        <radialGradient id={`glow-${id}`} cx="0.5" cy="0.9" r="0.6">
          <stop offset="0" stopColor="rgba(255,214,102,0.55)" />
          <stop offset="1" stopColor="rgba(255,214,102,0)" />
        </radialGradient>
        <filter id={`sh-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.55" />
        </filter>
      </defs>
      <ellipse cx="110" cy="108" rx="96" ry="14" fill={`url(#glow-${id})`} />
      {CARDS.map((c) => {
        const ink = c.red ? '#d4202c' : '#141414';
        const cx = 62 + c.x * 32;
        return (
          <g key={c.rank} transform={`rotate(${c.rot} ${cx} 150)`} filter={`url(#sh-${id})`}>
            <rect x={cx - W / 2} y="22" width={W} height={H} rx={R} fill={`url(#face-${id})`} stroke={`url(#edge-${id})`} strokeWidth="1.6" />
            <text x={cx - W / 2 + 6} y="38" fontSize="14" fontWeight="900" fill={ink} fontFamily="Georgia, 'Times New Roman', serif">{c.rank}</text>
            <text x={cx - W / 2 + 7} y="51" fontSize="11" fill={ink}>{c.suit}</text>
            <text x={cx} y="76" fontSize="30" textAnchor="middle" fill={ink}>{c.suit}</text>
            <text x={cx + W / 2 - 6} y="94" fontSize="11" fill={ink} textAnchor="end" transform={`rotate(180 ${cx + W / 2 - 9} 90)`}>{c.suit}</text>
          </g>
        );
      })}
    </svg>
  );
}
