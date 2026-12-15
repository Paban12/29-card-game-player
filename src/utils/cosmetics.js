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
  'lava-flow': { primary: '#2b0a05', secondary: '#fb923c', pattern: 'lava-flow' },
  'steampunk-gears': { primary: '#2a1a0c', secondary: '#d6a24a', pattern: 'steampunk-gears' },
  'crystal-rose': { primary: '#3b0a2a', secondary: '#f9a8d4', pattern: 'crystal-rose' },
  'aurora-borealis': { primary: '#04152a', secondary: '#5eead4', pattern: 'aurora' },
  'black-panther': { primary: '#07070a', secondary: '#f5c542', pattern: 'panther' },
  'samurai-sun': { primary: '#3a0606', secondary: '#f5c542', pattern: 'samurai-sun' },
  // artwork backs supplied by the user (PNG in public/store/backs; mirrors the catalog in the backend)
  'jewel-corner-back': { primary: '#4c1d95', secondary: '#fcd34d', pattern: 'image' },
  'imperial-gold-back': { primary: '#92400e', secondary: '#fde047', pattern: 'image' },
  'royal-diamond-back': { primary: '#0b1026', secondary: '#f5c542', pattern: 'image' },
  'royal-velvet-back': { primary: '#3b0764', secondary: '#f5c542', pattern: 'image' },
  'galaxy-night-back': { primary: '#1e1b4b', secondary: '#a78bfa', pattern: 'image' },
  'golden-sultan-back': { primary: '#451a03', secondary: '#fde047', pattern: 'image' },
  'emerald-dragon-back': { primary: '#064e3b', secondary: '#bef264', pattern: 'image' },
  'vintage-parchment-back': { primary: '#f3e6c4', secondary: '#b45309', pattern: 'image' },
  'neon-wave': { primary: '#2e1065', secondary: '#22d3ee', pattern: 'image' },
};
/** PNG artwork of a back, /store/backs/<key>.png (base-aware so the Android build finds it). */
export const backImageUrl = (key) => `${(typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/'}store/backs/${key}.png`;

/** Rarity of each premium back, so a card back can glow (epic purple, legendary gold) wherever it is drawn. */
export const BACK_RARITY = { 'royal-dragon': 'EPIC', 'neon-samurai': 'EPIC', 'ice-diamond': 'EPIC', 'golden-crown': 'LEGENDARY', 'cosmic-galaxy': 'LEGENDARY', 'phoenix-fire': 'LEGENDARY', dragon: 'LEGENDARY', 'gold-foil': 'EPIC', peacock: 'EPIC',
  'lava-flow': 'COMMON', 'steampunk-gears': 'RARE', 'crystal-rose': 'EPIC', 'aurora-borealis': 'EPIC', 'black-panther': 'LEGENDARY', 'samurai-sun': 'LEGENDARY',
  'jewel-corner-back': 'EPIC', 'imperial-gold-back': 'LEGENDARY', 'royal-diamond-back': 'LEGENDARY', 'royal-velvet-back': 'EPIC', 'galaxy-night-back': 'EPIC', 'golden-sultan-back': 'LEGENDARY', 'emerald-dragon-back': 'LEGENDARY', 'neon-wave': 'RARE', 'vintage-parchment-back': 'COMMON' };

export const FACE_STYLES = {
  classic: 'classic', 'bold-modern': 'bold', minimal: 'minimal', 'royal-gold': 'royal', neon: 'neon', 'large-index': 'large',
  'gold-leaf': 'goldleaf', 'jewel-corner': 'jewel', 'imperial-gold': 'imperial', 'royal-diamond': 'diamondroyal',
  'vintage-parchment': 'parchment', 'neon-cyber': 'cyber', 'emerald-court': 'emerald', 'ruby-luxe': 'ruby', 'obsidian-gold': 'obsidian', 'dragon-court': 'dragoncourt',
  'royal-castle': 'castle', 'neon-cyber-court': 'cybercourt', 'samurai-sakura': 'sakura', 'ocean-kingdom': 'oceank',
};

/** Card face paper colour per new style (mirrors design.scss), dark faces recolour the suits with the *-lt variants. Used by the contrast test. */
export const FACE_PALETTE = {
  parchment: { bg: '#f3e6c4', dark: false }, cyber: { bg: '#0a0f1f', dark: true }, emerald: { bg: '#ecfdf5', dark: false },
  ruby: { bg: '#fff1f2', dark: false }, obsidian: { bg: '#0d0b08', dark: true }, dragoncourt: { bg: '#1a0606', dark: true },
};
/** Suit colours used on dark faces (red and black suits both stay readable on near-black paper). */
export const SUIT_LIGHT = {
  'classic-2': { hearts: '#ff9a8a', diamonds: '#ff9a8a', clubs: '#f5f5f4', spades: '#f5f5f4' },
  'four-colour': { hearts: '#ff9a8a', diamonds: '#7dd3fc', clubs: '#86efac', spades: '#f5f5f4' },
};
/** Clubs colour on the new light faces: the 4-colour green is too pale on tinted paper, so it gets a deeper green there. */
export const SUIT_DARK_CLUBS = { 'classic-2': '#111827', 'four-colour': '#166534' };
/** Newest store items (shows a NEW badge; mirrors NEW_KEYS in backend/src/modules/store/catalog.js). */
export const NEW_KEYS = ['lava-flow', 'steampunk-gears', 'crystal-rose', 'aurora-borealis', 'black-panther', 'samurai-sun', 'vintage-parchment', 'neon-cyber', 'emerald-court', 'ruby-luxe', 'obsidian-gold', 'dragon-court', 'midnight-blue', 'casino-royale', 'sakura-garden', 'arctic-ice', 'neon-city', 'ruby-palace', 'desert-gold', 'volcano',
  'jewel-corner-back', 'imperial-gold-back', 'royal-diamond-back', 'royal-velvet-back', 'galaxy-night-back', 'golden-sultan-back', 'emerald-dragon-back', 'vintage-parchment-back', 'neon-wave',
  'royal-castle', 'neon-cyber-court', 'samurai-sakura', 'ocean-kingdom',
  'royal-red-table', 'galaxy-blue', 'royal-purple', 'wooden-classic', 'tropical-beach', 'marble-gold', 'ice-crystal', 'cyber-neon', 'dragon-throne', 'mystic-night', 'forest-garden'];

export const SUIT_SCHEMES = {
  'classic-2': { hearts: '#dc2626', diamonds: '#dc2626', clubs: '#111827', spades: '#111827' },
  'four-colour': { hearts: '#dc2626', diamonds: '#2563eb', clubs: '#16a34a', spades: '#111827' },
};

export const RARITY_COLOR = { COMMON: '#9ca3af', RARE: '#38bdf8', EPIC: '#c084fc', LEGENDARY: '#fbbf24' };

/** CSS background-image for any back design (adds the patterns the table themes do not use). */
export function backImage(cfg) {
  if (!cfg) return undefined;
  if (cfg.pattern === 'image') return `url("${backImageUrl(cfg.key)}") center / cover no-repeat`;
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

export const backConfig = (key) => (BACK_DESIGNS[key] ? { ...BACK_DESIGNS[key], key } : null);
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
  const l = SUIT_LIGHT[key] || SUIT_LIGHT['classic-2'];
  return { '--suit-h': s.hearts, '--suit-d': s.diamonds, '--suit-c': s.clubs, '--suit-s': s.spades, '--suit-h-lt': l.hearts, '--suit-d-lt': l.diamonds, '--suit-c-lt': l.clubs, '--suit-s-lt': l.spades, '--suit-c-dk': SUIT_DARK_CLUBS[key] || SUIT_DARK_CLUBS['classic-2'] };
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

/** True when a store item can be drawn by the player app (so no tile renders blank). 	hemes = the theme list (fallback list by default). */
export function hasPreview(item, themes = []) {
  if (item.type === 'CARD_BACK') return !!BACK_DESIGNS[item.key] && !!backImage(BACK_DESIGNS[item.key]);
  if (item.type === 'CARD_FACE') return !!FACE_STYLES[item.key];
  if (item.type === 'SUIT_COLORS') return !!SUIT_SCHEMES[item.key];
  if (item.type === 'TABLE_THEME') return themes.some((t) => t.key === item.key && t.felt && t.rim);
  return false;
}