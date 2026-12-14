import { useId } from 'react';

/** Joker face (inline SVG): gold court jester with a three-point cap on a deep-violet card. JK1 = gold, JK2 = silver. */
export default function JokerCard({ card = 'JK1', small = false, selected = false, legal = false, disabled = false, onClick, enter = false, staticView = false }) {
  const uid = useId().replace(/:/g, '');
  const silver = card === 'JK2';
  const c1 = silver ? '#f3f6fb' : '#f7d77a';
  const c2 = silver ? '#9aa6b8' : '#c8922a';
  const cls = ['pcard', 'pcard--joker'];
  if (small) cls.push('pcard--small');
  if (enter) cls.push('pcard--enter');
  if (selected) cls.push('pcard--selected');
  if (legal) cls.push('pcard--legal');
  if (disabled) cls.push('pcard--disabled');
  const Tag = staticView ? 'div' : 'button';
  const btn = staticView ? {} : { type: 'button', disabled, 'aria-pressed': selected, onClick: () => onClick && onClick(card) };
  return (
    <Tag
      {...btn}
      className={cls.join(' ')}
      style={{ padding: 0, font: 'inherit' }}
      aria-label={silver ? 'Silver joker' : 'Gold joker'}
      data-card={card}
      data-testid={`joker-card-${card}`}
    >
      <svg className="joker-svg" viewBox="0 0 64 92" role="img" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`jg-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={c1} />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
          <radialGradient id={`jb-${uid}`} cx="0.5" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#4b2a86" />
            <stop offset="1" stopColor="#1b0f3a" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="60" height="88" rx="7" fill={`url(#jb-${uid})`} stroke={`url(#jg-${uid})`} strokeWidth="1.6" />
        <rect x="6" y="6" width="52" height="80" rx="5" fill="none" stroke={`url(#jg-${uid})`} strokeWidth="0.6" strokeDasharray="2 2" />
        <path d="M32 17 L20 40 L44 40 Z" fill={`url(#jg-${uid})`} />
        <path d="M17 25 Q8 20 10 12 Q18 14 22 26 Z" fill={`url(#jg-${uid})`} />
        <path d="M47 25 Q56 20 54 12 Q46 14 42 26 Z" fill={`url(#jg-${uid})`} />
        <circle cx="32" cy="15" r="3" fill={c1} />
        <circle cx="10" cy="12" r="2.4" fill={c1} />
        <circle cx="54" cy="12" r="2.4" fill={c1} />
        <ellipse cx="32" cy="52" rx="13" ry="14" fill="#f6e7c8" stroke={c2} strokeWidth="0.8" />
        <circle cx="27" cy="50" r="1.8" fill="#1b0f3a" />
        <circle cx="37" cy="50" r="1.8" fill="#1b0f3a" />
        <path d="M26 57 Q32 63 38 57" fill="none" stroke="#b3262f" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M20 66 L32 76 L44 66 L38 80 L26 80 Z" fill={`url(#jg-${uid})`} opacity="0.95" />
        <text x="32" y="86" textAnchor="middle" fontSize="6.5" fontWeight="700" letterSpacing="1.6" fill={c1}>JOKER</text>
        <polygon points="12,15 13.5,19 17.5,19 14.3,21.4 15.5,25.4 12,23 8.5,25.4 9.7,21.4 6.5,19 10.5,19" fill={c1} />
        <polygon points="52,66 53.5,70 57.5,70 54.3,72.4 55.5,76.4 52,74 48.5,76.4 49.7,72.4 46.5,70 50.5,70" fill={c1} />
      </svg>
    </Tag>
  );
}
