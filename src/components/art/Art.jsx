import { useId } from 'react';
import { DEFAULT_THEME_KEY, FALLBACK_THEMES, cardBackImage, findTheme } from '../../utils/themes';

/** Inline SVG art set: coin, coin stack, treasure chest, achievement badges, level shield, theme thumbnails. All decorative unless a `title` is given. */

const a11y = (title) => (title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true, focusable: 'false' });

export function CoinIcon({ size = 24, title, spin = false, className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`art-coin ${spin ? 'art-coin--spin' : ''} ${className}`} width={size} height={size} viewBox="0 0 48 48" {...a11y(title)}>
      <defs>
        <radialGradient id={`${id}g`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.45" stopColor="#f2c94c" />
          <stop offset="1" stopColor="#b8860b" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="#8a6508" />
      <circle cx="24" cy="24" r="20" fill={`url(#${id}g)`} />
      <circle cx="24" cy="24" r="14.5" fill="none" stroke="#a87a0c" strokeWidth="2" strokeDasharray="2.5 2" />
      <path d="M24 13l3.2 7 7.6.8-5.7 5.1 1.7 7.5-6.8-4-6.8 4 1.7-7.5-5.7-5.1 7.6-.8z" fill="#b8860b" opacity="0.85" />
      <ellipse cx="17" cy="15" rx="6" ry="3" fill="#fff" opacity="0.35" transform="rotate(-35 17 15)" />
    </svg>
  );
}

export function CoinStack({ size = 64, count = 4, title }) {
  const n = Math.max(1, Math.min(6, count));
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" {...a11y(title)}>
      {Array.from({ length: n }).map((_, i) => {
        const y = 52 - i * 8;
        return (
          <g key={i}>
            <ellipse cx="32" cy={y + 4} rx="20" ry="7" fill="#8a6508" />
            <rect x="12" y={y - 4} width="40" height="8" fill="#d9a521" />
            <ellipse cx="32" cy={y - 4} rx="20" ry="7" fill="#f2c94c" stroke="#b8860b" strokeWidth="1.5" />
            <ellipse cx="32" cy={y - 5} rx="12" ry="3.8" fill="none" stroke="#b8860b" strokeWidth="1" opacity="0.7" />
          </g>
        );
      })}
    </svg>
  );
}

export function TreasureChest({ size = 96, open = false, title }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" {...a11y(title)}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8672f" />
          <stop offset="1" stopColor="#5b3416" />
        </linearGradient>
        <radialGradient id={`${id}glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3b0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f2c94c" stopOpacity="0" />
        </radialGradient>
      </defs>
      {open && <circle cx="48" cy="40" r="34" fill={`url(#${id}glow)`} />}
      <rect x="10" y="44" width="76" height="36" rx="5" fill={`url(#${id}w)`} stroke="#3a210d" strokeWidth="2" />
      {open ? (
        <g>
          <path d="M12 44 L20 18 H76 L84 44 Z" fill={`url(#${id}w)`} stroke="#3a210d" strokeWidth="2" transform="translate(0 -6) rotate(-6 48 44)" />
          <ellipse cx="48" cy="46" rx="34" ry="6" fill="#f2c94c" />
          <circle cx="34" cy="42" r="5" fill="#ffd966" stroke="#b8860b" />
          <circle cx="50" cy="40" r="5" fill="#ffd966" stroke="#b8860b" />
          <circle cx="63" cy="43" r="5" fill="#ffd966" stroke="#b8860b" />
        </g>
      ) : (
        <path d="M10 46 C10 24 86 24 86 46 Z" fill={`url(#${id}w)`} stroke="#3a210d" strokeWidth="2" />
      )}
      <rect x="10" y="52" width="76" height="6" fill="#d9a521" opacity="0.9" />
      <rect x="22" y="44" width="6" height="36" fill="#d9a521" />
      <rect x="68" y="44" width="6" height="36" fill="#d9a521" />
      <rect x="41" y="54" width="14" height="16" rx="3" fill="#f2c94c" stroke="#8a6508" strokeWidth="2" />
      <circle cx="48" cy="61" r="2.5" fill="#5b3416" />
    </svg>
  );
}

const GLYPHS = {
  cards: <><rect x="14" y="14" width="14" height="20" rx="2" fill="#fff" transform="rotate(-12 21 24)" /><rect x="22" y="14" width="14" height="20" rx="2" fill="#fff" stroke="#c0392b" transform="rotate(10 29 24)" /><path d="M29 20l3 4-3 4-3-4z" fill="#c0392b" /></>,
  trophy: <><path d="M16 12h16v8c0 6-4 10-8 10s-8-4-8-10z" fill="#fff" /><path d="M16 14h-5c0 6 2 9 6 10M32 14h5c0 6-2 9-6 10" fill="none" stroke="#fff" strokeWidth="2" /><rect x="21" y="30" width="6" height="5" fill="#fff" /><rect x="16" y="35" width="16" height="3" rx="1" fill="#fff" /></>,
  medal: <><path d="M16 8l6 14h4l6-14" fill="none" stroke="#fff" strokeWidth="3" /><circle cx="24" cy="30" r="9" fill="#fff" /><text x="24" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7a5a00">10</text></>,
  'medal-gold': <><path d="M16 8l6 14h4l6-14" fill="none" stroke="#fff" strokeWidth="3" /><circle cx="24" cy="30" r="9" fill="#fff" /><text x="24" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7a5a00">50</text></>,
  crown: <path d="M10 33l3-16 8 9 3-12 3 12 8-9 3 16z M12 36h24v3H12z" fill="#fff" />,
  double: <><text x="24" y="31" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">x2</text></>,
  redouble: <><text x="24" y="31" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">x4</text></>,
  gem: <><path d="M14 18l5-6h10l5 6-10 18z" fill="#fff" /><path d="M14 18h20M19 12l5 24M29 12l-5 24" stroke="#7a5a00" strokeWidth="1" fill="none" opacity="0.6" /></>,
  flame: <path d="M24 8c2 7 9 10 9 19a9 9 0 01-18 0c0-4 2-6 4-8 0 3 2 4 3 4-1-6 0-11 2-15z" fill="#fff" />,
  calendar: <><rect x="12" y="13" width="24" height="23" rx="3" fill="#fff" /><rect x="12" y="13" width="24" height="7" rx="3" fill="#e5484d" /><text x="24" y="32" textAnchor="middle" fontSize="12" fontWeight="800" fill="#333">7</text></>,
  shield: <><path d="M24 9l11 4v10c0 7-5 11-11 14-6-3-11-7-11-14V13z" fill="#fff" /><text x="24" y="28" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1e3a8a">5</text></>,
  'shield-gold': <><path d="M24 9l11 4v10c0 7-5 11-11 14-6-3-11-7-11-14V13z" fill="#fff" /><text x="24" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7a5a00">10</text></>,
  jacks: <><text x="24" y="31" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">JJ</text><path d="M15 36h18" stroke="#fff" strokeWidth="2" /></>,
  broom: <><path d="M30 8L22 26" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M14 28l10-4 6 8-10 6z" fill="#fff" /></>,
  chest: <><rect x="11" y="22" width="26" height="14" rx="2" fill="#fff" /><path d="M11 24c0-9 26-9 26 0z" fill="#fff" /><rect x="21" y="26" width="6" height="6" fill="#b8860b" /></>,
  friends: <><circle cx="18" cy="20" r="5" fill="#fff" /><circle cx="30" cy="20" r="5" fill="#fff" /><path d="M9 36c0-7 5-9 9-9s9 2 9 9zM21 36c0-6 4-9 9-9s9 3 9 9z" fill="#fff" opacity="0.9" /></>,
};
export const ACHIEVEMENT_ICON_KEYS = Object.keys(GLYPHS);

const BADGE_COLORS = {
  LOCKED: ['#59636e', '#2c343c'],
  IN_PROGRESS: ['#5b8def', '#2748a8'],
  COMPLETED: ['#ffd966', '#c98a00'],
  CLAIMED: ['#4cd6a0', '#177a57'],
};

/** Trophy / medal badge for an achievement icon key; colour follows state. */
export function AchievementBadge({ icon = 'trophy', status = 'LOCKED', size = 56, title }) {
  const id = useId().replace(/:/g, '');
  const [c1, c2] = BADGE_COLORS[status] || BADGE_COLORS.LOCKED;
  return (
    <svg className={`art-badge art-badge--${String(status).toLowerCase()}`} width={size} height={size} viewBox="0 0 48 48" {...a11y(title)}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22.5" fill={`url(#${id}b)`} stroke="rgba(0,0,0,.35)" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="19" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" />
      <g opacity={status === 'LOCKED' ? 0.45 : 1}>{GLYPHS[icon] || GLYPHS.trophy}</g>
      {status === 'CLAIMED' && (
        <g>
          <circle cx="37" cy="37" r="7.5" fill="#177a57" stroke="#fff" strokeWidth="1.5" />
          <path d="M33.5 37l2.5 2.5 4.5-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {status === 'LOCKED' && (
        <g>
          <rect x="31" y="31" width="12" height="10" rx="2" fill="#1c232a" stroke="#8fa89b" strokeWidth="1" />
          <path d="M34 31v-3a3 3 0 016 0v3" fill="none" stroke="#8fa89b" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

/** Shield showing the player's level. */
export function LevelShield({ level = 1, size = 40, title }) {
  const id = useId().replace(/:/g, '');
  const tier = level >= 10 ? ['#fff3b0', '#d9a521', '#8a6508'] : level >= 5 ? ['#e8f0ff', '#7aa2ff', '#2f4fb0'] : ['#e8fff4', '#4cd6a0', '#177a57'];
  const label = String(level);
  return (
    <svg className="art-shield" width={size} height={size} viewBox="0 0 48 52" {...a11y(title || `Level ${level}`)} data-testid="level-shield">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tier[0]} />
          <stop offset="0.45" stopColor={tier[1]} />
          <stop offset="1" stopColor={tier[2]} />
        </linearGradient>
      </defs>
      <path d="M24 2l19 6v14c0 13-8 22-19 28C13 44 5 35 5 22V8z" fill={`url(#${id}s)`} stroke="#0b1510" strokeWidth="2" />
      <path d="M24 7l14 4.5V22c0 9.5-5.500 16.500-14 21-8.500-4.500-14-11.500-14-21V11.500z" fill="rgba(0,0,0,.28)" />
      <text x="24" y={label.length > 2 ? 31 : 32} textAnchor="middle" fontSize={label.length > 2 ? 14 : 19} fontWeight="900" fill="#fff" stroke="rgba(0,0,0,.45)" strokeWidth="0.6">{label}</text>
    </svg>
  );
}

/** Miniature table used in the theme picker. */
export function ThemeThumb({ theme, width = 132, selected = false, title }) {
  const t = theme || findTheme(DEFAULT_THEME_KEY, FALLBACK_THEMES);
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`art-theme ${selected ? 'art-theme--selected' : ''}`} width={width} height={width * 0.68} viewBox="0 0 132 90" {...a11y(title || t.name)}>
      <defs>
        <radialGradient id={`${id}f`} cx="50%" cy="42%" r="65%">
          <stop offset="0" stopColor={t.felt.base} />
          <stop offset="0.6" stopColor={t.felt.mid} />
          <stop offset="1" stopColor={t.felt.edge} />
        </radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.rim.highlight} />
          <stop offset="0.5" stopColor={t.rim.color} />
          <stop offset="1" stopColor={t.rim.highlight} />
        </linearGradient>
        <pattern id={`${id}p`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="none" />
          <rect width="1" height="6" fill="#fff" opacity="0.07" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="130" height="88" rx="14" fill="#0a1510" />
      <ellipse cx="66" cy="45" rx="60" ry="38" fill={`url(#${id}r)`} stroke="rgba(0,0,0,.5)" />
      <ellipse cx="66" cy="45" rx="53" ry="31" fill={`url(#${id}f)`} />
      <ellipse cx="66" cy="45" rx="53" ry="31" fill={`url(#${id}p)`} />
      <g>
        {[-14, 0, 14].map((dx, i) => (
          <g key={dx} transform={`translate(${66 + dx} 44) rotate(${(i - 1) * 12})`}>
            <rect x="-7" y="-10" width="14" height="20" rx="2" fill={t.cardBack.primary} stroke={t.cardBack.secondary} strokeWidth="1.2" />
            <rect x="-4" y="-7" width="8" height="14" rx="1" fill="none" stroke={t.cardBack.secondary} strokeWidth="0.8" opacity="0.8" />
          </g>
        ))}
      </g>
      <circle cx="66" cy="14" r="3" fill={t.accent} />
      <circle cx="66" cy="76" r="3" fill={t.accent} />
    </svg>
  );
}

/** Large card-back sample drawn with the theme colours. */
export function CardBackSample({ theme, width = 44 }) {
  const t = theme || FALLBACK_THEMES[0];
  return <span className="card-back-sample" style={{ width, height: width * 1.4, backgroundImage: cardBackImage(t.cardBack), borderColor: t.cardBack.secondary }} aria-hidden="true" data-pattern={t.cardBack.pattern} />;
}
