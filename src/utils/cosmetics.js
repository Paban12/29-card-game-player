/** Cosmetic designs (card backs, card faces, suit colours): CSS/gradient only, mirrors backend/src/modules/store/catalog.js. */
import { cardBackImage } from './themes';
import { artBack } from './cardArt';

export const DEFAULT_BACK = 'royal-red';
export const DEFAULT_FACE = 'classic';
export const DEFAULT_SUITS = 'classic-2';

export const BACK_DESIGNS = {
  'royal-red': { primary: '#9f1239', secondary: '#fcd34d', pattern: 'diamonds' },
  'ocean-blue': { primary: '#0c4a6e', secondary: '#7dd3fc', pattern: 'waves' },
  emerald: { primary: '#065f46', secondary: '#6ee7b7', pattern: 'stripes' },
  midnight: { primary: '#0f172a', secondary: '#a78bfa', pattern: 'stars' },
  'gold-foil': { primary: '#78350f', secondary: '#fde68a', pattern: 'crest' },
  mandala: { primary: '#7c2d12', secondary: '#fdba74', pattern: 'mandala' },
  peacock: { primary: '#134e4a', secondary: '#2dd4bf', pattern: 'feathers' },
  'neon-grid': { primary: '#0b0b1e', secondary: '#22d3ee', pattern: 'grid' },
  'rose-lace': { primary: '#831843', secondary: '#fbcfe8', pattern: 'lace' },
  dragon: { primary: '#450a0a', secondary: '#f59e0b', pattern: 'dragon' },
  'violet-dusk': { primary: '#3b0764', secondary: '#e9d5ff', pattern: 'diamonds' },
  'royal-dragon': { primary: '#3b0a0a', secondary: '#f5c542', pattern: 'royal-dragon' },
  'neon-samurai': { primary: '#12082e', secondary: '#f472b6', pattern: 'samurai' },
  'ice-diamond': { primary: '#0b2a4a', secondary: '#7dd3fc', pattern: 'ice-diamond' },
  'golden-crown': { primary: '#2a1a02', secondary: '#f5c542', pattern: 'golden-crown' },
  'cosmic-galaxy': { primary: '#0a0626', secondary: '#a78bfa', pattern: 'galaxy' },
  'phoenix-fire': { primary: '#3b0707', secondary: '#fbbf24', pattern: 'phoenix' },
};

/** Rarity of each premium back, so a card back can glow (epic purple, legendary gold) wherever it is drawn. */
export const BACK_RARITY = { 'royal-dragon': 'EPIC', 'neon-samurai': 'EPIC', 'ice-diamond': 'EPIC', 'golden-crown': 'LEGENDARY', 'cosmic-galaxy': 'LEGENDARY', 'phoenix-fire': 'LEGENDARY', dragon: 'LEGENDARY', 'gold-foil': 'EPIC', peacock: 'EPIC' };

export const FACE_STYLES = {
  classic: 'classic', 'bold-modern': 'bold', minimal: 'minimal', 'royal-gold': 'royal', neon: 'neon', 'large-index': 'large',
  'gold-leaf': 'goldleaf', 'jewel-corner': 'jewel', 'imperial-gold': 'imperial', 'royal-diamond': 'diamondroyal',
};

export const SUIT_SCHEMES = {
  'classic-2': { hearts: '#dc2626', diamonds: '#dc2626', clubs: '#111827', spades: '#111827' },
  'four-colour': { hearts: '#dc2626', diamonds: '#2563eb', clubs: '#16a34a', spades: '#111827' },
};

export const RARITY_COLOR = { COMMON: '#9ca3af', RARE: '#38bdf8', EPIC: '#c084fc', LEGENDARY: '#fbbf24' };

/** CSS background-image for any back design (adds the patterns the table themes do not use). */
export function backImage(cfg) {
  if (!cfg) return undefined;
  const art = artBack(cfg);
  if (art) return art;
  const a = cfg.primary;
  const b = cfg.secondary;
  switch (cfg.pattern) {
    case 'mandala':
      return `radial-gradient(circle at 50% 50%, ${b} 0 3px, transparent 4px), repeating-radial-gradient(circle at 50% 50%, ${b}77 0 1.5px, transparent 1.5px 7px), repeating-conic-gradient(from 0deg at 50% 50%, ${b}44 0 10deg, transparent 10deg 20deg), ${a}`;
    case 'feathers':
      return `radial-gradient(ellipse at 50% 0%, ${b}99 0 30%, transparent 31%) 0 0 / 12px 14px, radial-gradient(ellipse at 50% 0%, ${b}55 0 30%, transparent 31%) 6px 7px / 12px 14px, ${a}`;
    case 'grid':
      return `linear-gradient(${b}88 1px, transparent 1px) 0 0 / 9px 9px, linear-gradient(90deg, ${b}88 1px, transparent 1px) 0 0 / 9px 9px, radial-gradient(circle at 50% 100%, ${b}55, transparent 70%), ${a}`;
    case 'lace':
      return `radial-gradient(circle at 50% 50%, transparent 0 2px, ${b}88 2.5px 3.5px, transparent 4px) 0 0 / 9px 9px, radial-gradient(circle, ${b}66 0 1px, transparent 1.5px) 4px 4px / 9px 9px, ${a}`;
    case 'dragon':
      return `repeating-conic-gradient(from 30deg at 50% 120%, ${b}66 0 8deg, transparent 8deg 16deg), radial-gradient(circle at 50% 45%, ${b} 0 5px, ${a} 6px 9px, ${b}88 10px 11px, transparent 12px), ${a}`;
    default:
      return cardBackImage(cfg);
  }
}

export const backConfig = (key) => BACK_DESIGNS[key] || null;
export const backRarity = (key) => (BACK_RARITY[key] || '').toLowerCase() || undefined;

/** Inline CSS variables for one card back (used per seat and in previews). */
export function backVars(key) {
  const cfg = backConfig(key);
  if (!cfg) return undefined;
  return { '--cos-back-image': backImage(cfg), '--cos-back-secondary': cfg.secondary };
}

export function suitVars(key) {
  const s = SUIT_SCHEMES[key];
  if (!s) return undefined;
  return { '--suit-h': s.hearts, '--suit-d': s.diamonds, '--suit-c': s.clubs, '--suit-s': s.spades };
}

export const faceStyle = (key) => FACE_STYLES[key] || FACE_STYLES.classic;

/** Writes the equipped cosmetics onto the document root. The default back keeps the table theme's back. */
export function applyCosmeticVars(sel, el = typeof document !== 'undefined' ? document.documentElement : null) {
  const back = sel?.CARD_BACK && sel.CARD_BACK !== DEFAULT_BACK ? backVars(sel.CARD_BACK) : undefined;
  const suits = suitVars(sel?.SUIT_COLORS || DEFAULT_SUITS);
  const face = faceStyle(sel?.CARD_FACE || DEFAULT_FACE);
  if (el) {
    ['--cos-back-image', '--cos-back-secondary'].forEach((k) => { if (back) el.style.setProperty(k, back[k]); else el.style.removeProperty(k); });
    Object.entries(suits || {}).forEach(([k, v]) => el.style.setProperty(k, v));
    el.setAttribute('data-card-face', face);
    const rar = sel?.CARD_BACK ? backRarity(sel.CARD_BACK) : undefined;
    if (rar) el.setAttribute('data-back-rarity', rar); else el.removeAttribute('data-back-rarity');
  }
  return { back, suits, face };
}
