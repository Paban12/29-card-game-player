/** Premium onboarding illustrations drawn in code (no image files). */

function Platform() {
  return (
    <g>
      <ellipse cx="160" cy="214" rx="132" ry="30" fill="#000" opacity=".35" />
      <ellipse cx="160" cy="200" rx="128" ry="30" fill="#8a5d12" />
      <ellipse cx="160" cy="194" rx="128" ry="30" fill="url(#obGold)" />
      <ellipse cx="160" cy="192" rx="114" ry="24" fill="#0c3a34" stroke="#f2c13b" strokeWidth="2" />
      <ellipse cx="160" cy="192" rx="90" ry="17" fill="none" stroke="#2f8f78" strokeOpacity=".5" />
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="obGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe083" /><stop offset=".5" stopColor="#e9b52f" /><stop offset="1" stopColor="#a4700f" />
      </linearGradient>
      <radialGradient id="obRay" cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#ffd25a" stopOpacity=".85" /><stop offset="1" stopColor="#ffd25a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="obFelt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1f9a58" /><stop offset="1" stopColor="#0b5a35" />
      </linearGradient>
      <linearGradient id="obRed" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c8283a" /><stop offset="1" stopColor="#7d0f22" />
      </linearGradient>
    </defs>
  );
}

function Rays({ cy = 130 }) {
  return (
    <g className="ob-rays">
      <circle cx="160" cy={cy} r="120" fill="url(#obRay)" />
      {Array.from({ length: 12 }).map((_, k) => (
        <path key={k} d="M160 130 L150 -20 L170 -20 Z" fill="#ffd25a" opacity=".13" transform={`rotate(${k * 30} 160 ${cy})`} />
      ))}
    </g>
  );
}

const SPADE = 'M0 -14 C6 -6 15 -3 15 5 A7.5 7.5 0 0 1 2.500 9.500 C3 14 4.500 17 7 20 H-7 C-4.500 17 -3 14 -2.500 9.500 A7.500 7.500 0 0 1 -15 5 C-15 -3 -6 -6 0 -14 Z';

function Chip({ x, y, color, n, dark }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="14" rx="32" ry="11" fill={dark} />
      <ellipse cy="6" rx="32" ry="11" fill={dark} />
      <ellipse cy="-2" rx="32" ry="11" fill={color} stroke="#fff" strokeOpacity=".8" strokeWidth="2" />
      {Array.from({ length: 8 }).map((_, k) => (
        <rect key={k} x="-3" y="-13" width="6" height="4" fill="#fff" opacity=".9" transform={`rotate(${k * 45} 0 -2) translate(0 0)`} />
      ))}
      <ellipse cy="-2" rx="21" ry="7.500" fill={color} stroke="#fff" strokeOpacity=".6" />
      <text y="3" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" stroke="#00000066" strokeWidth=".6">{n}</text>
    </g>
  );
}

export function RobotScene() {
  return (
    <svg viewBox="0 0 320 250" role="img" aria-label="A friendly robot holding cards at a table">
      <Defs /><Rays /><Platform />
      <g transform="rotate(-18 70 70)" opacity=".5"><rect x="48" y="30" width="46" height="64" rx="6" fill="#0d2d2a" stroke="#c9a23a" /><text x="56" y="52" fontSize="14" fill="#c9a23a" fontWeight="700">A</text></g>
      <g transform="rotate(16 250 70)" opacity=".5"><rect x="226" y="34" width="46" height="64" rx="6" fill="#0d2d2a" stroke="#c9a23a" /><text x="234" y="56" fontSize="14" fill="#c9a23a" fontWeight="700">A</text></g>
      <g className="ob-float">
        <line x1="160" y1="42" x2="160" y2="24" stroke="#f2c13b" strokeWidth="3" />
        <circle cx="160" cy="20" r="7" fill="url(#obGold)" />
        <ellipse cx="160" cy="176" rx="46" ry="12" fill="#000" opacity=".25" />
        <rect x="128" y="132" width="64" height="48" rx="22" fill="#eef2f6" />
        <rect x="108" y="40" width="104" height="92" rx="40" fill="#f6f8fb" stroke="#cfd8e2" strokeWidth="2" />
        <rect x="100" y="70" width="14" height="36" rx="7" fill="url(#obGold)" />
        <rect x="206" y="70" width="14" height="36" rx="7" fill="url(#obGold)" />
        <path d="M107 62 C110 28 210 28 213 62" fill="none" stroke="url(#obGold)" strokeWidth="6" strokeLinecap="round" />
        <rect x="120" y="58" width="80" height="54" rx="24" fill="#071c33" />
        <path d="M138 86 q9 -10 18 0" stroke="#3de0ff" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M164 86 q9 -10 18 0" stroke="#3de0ff" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M148 96 q12 12 24 0" stroke="#3de0ff" strokeWidth="4" fill="none" strokeLinecap="round" />
        <g transform="translate(160 160)">
          {[[-34, -12, -22], [-18, -16, -8], [0, -18, 6], [18, -14, 20]].map(([x, y, r], k) => (
            <g key={k} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x="-14" y="-24" width="28" height="42" rx="4" fill="#fff8e6" stroke="#b8902e" />
              {k === 3 ? <><text x="-9" y="-6" fontSize="11" fontWeight="800" fill="#111">29</text><path d={SPADE} transform="translate(0 6) scale(.55)" fill="#111" /></> : <text x="-9" y="-8" fontSize="11" fontWeight="800" fill={k === 1 ? '#c8283a' : '#111'}>{['9', '8', '9'][k] || ''}</text>}
            </g>
          ))}
        </g>
        <circle cx="116" cy="168" r="13" fill="#eef2f6" stroke="#cfd8e2" /><circle cx="204" cy="168" r="13" fill="#eef2f6" stroke="#cfd8e2" />
      </g>
    </svg>
  );
}

export function TrumpScene() {
  return (
    <svg viewBox="0 0 320 250" role="img" aria-label="Bid chips and a hidden trump card">
      <Defs /><Rays /><Platform />
      <Chip x={92} y={168} color="#1b9a55" dark="#0b5a35" n={16} />
      <Chip x={132} y={146} color="#e8b93a" dark="#a4700f" n={20} />
      <Chip x={160} y={118} color="#d6283c" dark="#7d0f22" n={24} />
      <g transform="translate(212 40) rotate(8)"><g className="ob-float">
        <rect width="86" height="124" rx="10" fill="url(#obRed)" stroke="#fff3d0" strokeWidth="4" />
        <rect x="9" y="9" width="68" height="106" rx="6" fill="none" stroke="#f2c13b" strokeOpacity=".7" strokeDasharray="3 3" />
        <path d={SPADE} transform="translate(43 62) scale(2.1)" fill="url(#obGold)" stroke="#fff3d0" strokeWidth=".6" />
      </g></g>
    </svg>
  );
}

const CROWN = 'M-56 36 L-66 -14 L-34 10 L-16 -24 L0 -34 L16 -24 L34 10 L66 -14 L56 36 Z';

function Sparkle({ x, y, s = 1, d = 0 }) {
  return (
    <path className="ob-twinkle" style={{ animationDelay: `${d}s` }} transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -9 C1 -3 3 -1 9 0 C3 1 1 3 0 9 C-1 3 -3 1 -9 0 C-3 -1 -1 -3 0 -9 Z" fill="#ffd54a" filter="url(#ptGlow)" />
  );
}

export function PartnerScene() {
  const seat = (x, y, c1, c2, k) => (
    <g key={k} className="ob-pulse" transform={`translate(${x} ${y})`}>
      <circle r="31" fill="#ffd54a" opacity=".35" filter="url(#ptGlow)" />
      <circle r="27" fill="url(#ptGold)" stroke="#fff3c0" strokeWidth="2" />
      <circle r="21" fill={c1} />
      <circle r="21" fill="url(#ptGloss)" />
      <circle cy="-6" r="8" fill="#0d1b3a" opacity=".92" />
      <path d="M-14 15 q14 -19 28 0 z" fill="#0d1b3a" opacity=".92" />
      <ellipse cx="-7" cy="-14" rx="9" ry="4" fill="#fff" opacity=".35" transform="rotate(-25 -7 -14)" />
    </g>
  );
  const card = (x, y, r, face) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-21" y="-30" width="42" height="60" rx="5" fill="#000" opacity=".3" transform="translate(2 3)" />
      <rect x="-21" y="-30" width="42" height="60" rx="5" fill="#fbf6e8" stroke="#d8c78a" />
      {face}
    </g>
  );
  return (
    <svg viewBox="0 0 320 300" role="img" aria-label="Four players in two teams around a table, partners opposite each other">
      <defs>
        <linearGradient id="ptGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b0" /><stop offset=".25" stopColor="#ffd23f" /><stop offset=".5" stopColor="#d9961a" />
          <stop offset=".72" stopColor="#ffe27a" /><stop offset="1" stopColor="#a8700d" />
        </linearGradient>
        <linearGradient id="ptRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6c0" /><stop offset=".35" stopColor="#f6c935" /><stop offset=".7" stopColor="#c98a14" /><stop offset="1" stopColor="#ffe27a" />
        </linearGradient>
        <radialGradient id="ptFelt" cx=".5" cy=".4" r=".7"><stop offset="0" stopColor="#2fbf6c" /><stop offset=".6" stopColor="#157a45" /><stop offset="1" stopColor="#0a4a2b" /></radialGradient>
        <radialGradient id="ptGloss" cx=".35" cy=".25" r=".8"><stop offset="0" stopColor="#ffe9a0" stopOpacity=".45" /><stop offset=".5" stopColor="#ffd23f" stopOpacity="0" /></radialGradient>
        <radialGradient id="ptHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffe27a" stopOpacity=".9" /><stop offset="1" stopColor="#ffd23f" stopOpacity="0" /></radialGradient>
        <radialGradient id="ptRuby" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#ff8a8a" /><stop offset=".5" stopColor="#e0243a" /><stop offset="1" stopColor="#7d0f22" /></radialGradient>
        <linearGradient id="ptSweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffd23f" stopOpacity="0" /><stop offset=".5" stopColor="#ffe9a0" stopOpacity=".9" /><stop offset="1" stopColor="#ffd23f" stopOpacity="0" /></linearGradient>
        <filter id="ptGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <clipPath id="ptCrownClip"><path d={CROWN} /></clipPath>
        <clipPath id="ptRimClip"><ellipse cx="160" cy="212" rx="150" ry="66" /></clipPath>
      </defs>

      <circle cx="160" cy="92" r="120" fill="url(#ptHalo)" opacity=".55" />
      <g className="ob-rays-s" style={{ transformOrigin: '160px 92px' }}>
        {Array.from({ length: 10 }).map((_, k) => <path key={k} d="M160 92 L152 -30 L168 -30 Z" fill="#ffe27a" opacity=".16" transform={`rotate(${k * 36} 160 92)`} />)}
      </g>

      <g className="ob-float">
        {card(126, 40, -16, <g><text x="-16" y="-14" fontSize="12" fontWeight="800" fill="#c8283a">2</text><path d="M0 -10 C6 -2 14 0 14 8 A6.500 6.500 0 0 1 3 12 C3 16 4 18 6 21 H-6 C-4 18 -3 16 -3 12 A6.500 6.500 0 0 1 -14 8 C-14 0 -6 -2 0 -10Z" fill="#c8283a" transform="translate(0 4)" /></g>)}
        {card(194, 40, 16, <g><text x="-16" y="-14" fontSize="12" fontWeight="800" fill="#c8283a">A</text><path d="M0 -10 L12 6 L0 22 L-12 6 Z" fill="#c8283a" transform="translate(0 2)" /></g>)}
        {card(160, 30, 0, <g><text x="-16" y="-14" fontSize="12" fontWeight="800" fill="#111">9</text><path d="M0 -10 C6 -2 14 0 14 8 A6.500 6.500 0 0 1 3 12 C3 16 4 18 6 21 H-6 C-4 18 -3 16 -3 12 A6.500 6.500 0 0 1 -14 8 C-14 0 -6 -2 0 -10Z" fill="#111" transform="translate(0 4)" /></g>)}
      </g>

      <g transform="translate(160 92)"><g className="ob-float">
        <path d={CROWN} fill="#ffd23f" opacity=".5" filter="url(#ptGlow)" />
        <path d={CROWN} fill="url(#ptGold)" stroke="#fff6c0" strokeWidth="2" strokeLinejoin="round" />
        <path d="M-56 36 Q0 50 56 36 L54 48 Q0 62 -54 48 Z" fill="url(#ptRim)" stroke="#fff6c0" strokeWidth="1.5" />
        <path d="M-40 4 L-30 28 M-14 -14 L-8 26 M14 -14 L8 26 M40 4 L30 28" stroke="#fff6c0" strokeOpacity=".6" strokeWidth="2" fill="none" />
        <ellipse cx="0" cy="26" rx="8" ry="9" fill="url(#ptRuby)" stroke="#fff3c0" />
        <ellipse cx="-30" cy="30" rx="4" ry="4.500" fill="url(#ptRuby)" /><ellipse cx="30" cy="30" rx="4" ry="4.500" fill="url(#ptRuby)" />
        {[[0, -37, 6], [-67, -17, 5], [67, -17, 5]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill="url(#ptGold)" stroke="#fff6c0" />)}
        <g clipPath="url(#ptCrownClip)"><rect className="ob-sweep" x="-30" y="-50" width="26" height="130" fill="url(#ptSweep)" transform="skewX(-20)" /></g>
      </g></g>

      <ellipse cx="160" cy="238" rx="150" ry="58" fill="#000" opacity=".4" />
      <ellipse cx="160" cy="212" rx="156" ry="70" fill="#ffd23f" opacity=".3" filter="url(#ptGlow)" />
      <ellipse cx="160" cy="216" rx="150" ry="66" fill="#8a5a0c" />
      <ellipse cx="160" cy="212" rx="150" ry="66" fill="url(#ptRim)" stroke="#fff6c0" strokeWidth="1.5" />
      <ellipse cx="160" cy="212" rx="140" ry="57" fill="#8a5a0c" />
      <ellipse cx="160" cy="212" rx="136" ry="54" fill="url(#ptFelt)" />
      <ellipse cx="160" cy="212" rx="112" ry="40" fill="none" stroke="#fff" strokeOpacity=".13" />
      <path d="M30 196 Q160 140 290 196" fill="none" stroke="#ffe27a" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" clipPath="url(#ptRimClip)" />
      <g clipPath="url(#ptRimClip)"><rect className="ob-sweep2" x="-20" y="140" width="40" height="150" fill="url(#ptSweep)" opacity=".5" transform="skewX(-20)" /></g>
      <path d="M160 166 V258" stroke="#ffd23f" strokeWidth="2" strokeDasharray="5 5" />
      <path d="M34 212 H286" stroke="#ffd23f" strokeWidth="2" strokeDasharray="5 5" />
      <path d="M0 -12 C6 -4 15 -2 15 6 A7.500 7.500 0 0 1 2.500 10 C3 14 4.500 17 7 20 H-7 C-4.500 17 -3 14 -2.500 10 A7.500 7.500 0 0 1 -15 6 C-15 -2 -6 -4 0 -12Z" transform="translate(112 212)" fill="#f4eccc" />
      <path d="M206 204 c-9 -11 -22 -2 -13 9 l13 13 l13 -13 c9 -11 -4 -20 -13 -9z" fill="#ff3b30" filter="url(#ptGlow)" />
      {seat(160, 166, '#f6b81a', '#e8a81f', 'n')}
      {seat(160, 258, '#f6b81a', '#e8a81f', 's')}
      {seat(30, 212, '#2f7cf0', '#1f5fd0', 'w')}
      {seat(290, 212, '#2f7cf0', '#1f5fd0', 'e')}

      <Sparkle x={70} y={70} s={1} d={0} /><Sparkle x={256} y={60} s={1.2} d={0.7} /><Sparkle x={110} y={150} s={.7} d={1.3} />
      <Sparkle x={228} y={150} s={.8} d={0.4} /><Sparkle x={160} y={8} s={.9} d={1.8} /><Sparkle x={40} y={150} s={.6} d={1} />
    </svg>
  );
}
export function PointsScene() {
  const cards = [['J', '3', '#111'], ['9', '2', '#c8283a'], ['A', '1', '#111'], ['10', '1', '#c8283a']];
  return (
    <svg viewBox="0 0 320 250" role="img" aria-label="Card points: Jack 3, Nine 2, Ace 1, Ten 1">
      <Defs /><Rays /><Platform />
      <g className="ob-float">
        {cards.map(([r, p, c], k) => (
          <g key={r} transform={`translate(${52 + k * 60} 74) rotate(${(k - 1.5) * 9})`}>
            <rect width="54" height="82" rx="7" fill="#fff8e6" stroke="#b8902e" strokeWidth="2" />
            <text x="9" y="26" fontSize="20" fontWeight="800" fill={c}>{r}</text>
            <path d={SPADE} transform="translate(27 52) scale(.8)" fill={c} />
            <circle cx="27" cy="92" r="13" fill="url(#obGold)" stroke="#fff3d0" strokeWidth="2" />
            <text x="27" y="97" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2a1a00">{p}</text>
          </g>
        ))}
      </g>
      <text x="160" y="214" textAnchor="middle" fontSize="15" fontWeight="800" fill="#ffe083">28 + last trick 1 = 29</text>
    </svg>
  );
}

export function MatchScene() {
  return (
    <svg viewBox="0 0 320 250" role="img" aria-label="A six round match with a trophy">
      <Defs /><Rays /><Platform />
      <g className="ob-float">
        <path d="M122 60 H198 V104 A38 38 0 0 1 122 104 Z" fill="url(#obGold)" stroke="#fff3d0" strokeWidth="2" />
        <path d="M122 72 H100 a4 4 0 0 0 -4 4 c0 22 14 34 28 34 M198 72 H220 a4 4 0 0 1 4 4 c0 22 -14 34 -28 34" fill="none" stroke="url(#obGold)" strokeWidth="7" />
        <rect x="148" y="140" width="24" height="22" fill="url(#obGold)" />
        <rect x="128" y="160" width="64" height="14" rx="4" fill="url(#obGold)" stroke="#fff3d0" />
        <path d={SPADE} transform="translate(160 98) scale(1.1)" fill="#7d0f22" />
      </g>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <g key={k} transform={`translate(${70 + k * 36} 206)`}>
          <circle r="13" fill={k < 4 ? '#1b9a55' : '#0c3a34'} stroke="#f2c13b" strokeWidth="2" />
          <text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{k + 1}</text>
        </g>
      ))}
    </svg>
  );
}



