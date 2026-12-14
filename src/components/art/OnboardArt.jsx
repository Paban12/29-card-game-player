/** Inline SVG illustrations for the onboarding slides (no image files). */
const gold = '#e5b94a';

export function TeamArt() {
  return (
    <svg viewBox="0 0 220 180" role="img" aria-label="Two teams of two players around a table">
      <ellipse cx="110" cy="92" rx="86" ry="52" fill="#0f7a4d" stroke="#5b3a1e" strokeWidth="6" />
      <ellipse cx="110" cy="92" rx="60" ry="32" fill="none" stroke="#ffffff22" />
      {[[110, 22, gold], [110, 162, gold], [20, 92, '#6c8cff'], [200, 92, '#6c8cff']].map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="18" fill={c} />
          <circle cx={x} cy={y - 4} r="6" fill="#0b1a13" opacity=".6" />
          <path d={`M${x - 10} ${y + 12} q10 -10 20 0`} stroke="#0b1a13" strokeOpacity=".6" strokeWidth="4" fill="none" />
        </g>
      ))}
      <path d="M110 40 V144" stroke={gold} strokeWidth="2" strokeDasharray="4 5" opacity=".7" />
      <path d="M38 92 H182" stroke="#6c8cff" strokeWidth="2" strokeDasharray="4 5" opacity=".7" />
    </svg>
  );
}

export function BidArt() {
  return (
    <svg viewBox="0 0 220 180" role="img" aria-label="Bid chips and a hidden trump card">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${28 + i * 34} ${120 - i * 14})`}>
          <circle r="22" fill={['#3ec28f', gold, '#e5484d'][i]} stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeDasharray="6 5" />
          <text textAnchor="middle" y="6" fontWeight="800" fontSize="16" fill="#0b1a13">{[16, 20, 24][i]}</text>
        </g>
      ))}
      <g transform="translate(130 28) rotate(8)">
        <rect width="64" height="92" rx="9" fill="#9f1239" stroke="#fff" strokeWidth="3" />
        <rect x="8" y="8" width="48" height="76" rx="5" fill="none" stroke={gold} strokeWidth="2" strokeDasharray="4 3" />
        <text x="32" y="58" textAnchor="middle" fontSize="34" fill={gold} fontWeight="800">?</text>
      </g>
    </svg>
  );
}

export function RobotArt() {
  return (
    <svg viewBox="0 0 220 180" role="img" aria-label="A friendly robot filling an empty seat">
      <rect x="62" y="40" width="96" height="84" rx="22" fill="#6c8cff" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
      <circle cx="90" cy="80" r="11" fill="#0b1a13" />
      <circle cx="130" cy="80" r="11" fill="#0b1a13" />
      <circle cx="93" cy="77" r="4" fill="#fff" />
      <circle cx="133" cy="77" r="4" fill="#fff" />
      <rect x="88" y="104" width="44" height="7" rx="3.5" fill="#0b1a13" opacity=".7" />
      <line x1="110" y1="40" x2="110" y2="22" stroke="#fff" strokeWidth="4" />
      <circle cx="110" cy="18" r="7" fill={gold} />
      <rect x="82" y="128" width="56" height="30" rx="10" fill="#4a64c8" />
    </svg>
  );
}
