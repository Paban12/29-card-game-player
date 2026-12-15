/** Table theme catalog (offline fallback that mirrors backend/src/modules/rewards/catalog.js) and CSS-variable helpers. */

export const DEFAULT_THEME_KEY = 'classic-green';

export const FALLBACK_THEMES = [
  { key: 'classic-green', name: 'Classic Green Felt', description: 'The traditional card-room felt.', access: 'FREE', price: 0, minLevel: 1, felt: { base: '#0f5132', mid: '#0b3d26', edge: '#062417', pattern: 'weave' }, rim: { color: '#5b3a1e', highlight: '#8a5a2e', style: 'walnut' }, cardBack: { primary: '#1e3a8a', secondary: '#c9a227', pattern: 'diamonds' }, accent: '#f5c542' },
  { key: 'royal-blue', name: 'Royal Blue', description: 'Deep sapphire felt with a silver rim.', access: 'COIN', price: 300, minLevel: 1, felt: { base: '#1d4ed8', mid: '#1e3a8a', edge: '#0f1f52', pattern: 'weave' }, rim: { color: '#475569', highlight: '#cbd5e1', style: 'silver' }, cardBack: { primary: '#0f172a', secondary: '#60a5fa', pattern: 'stripes' }, accent: '#93c5fd' },
  { key: 'crimson-velvet', name: 'Crimson Velvet', description: 'Red velvet in a mahogany frame.', access: 'COIN', price: 500, minLevel: 1, felt: { base: '#9f1239', mid: '#7f1230', edge: '#4c0519', pattern: 'velvet' }, rim: { color: '#3b1d12', highlight: '#7c3f24', style: 'mahogany' }, cardBack: { primary: '#7f1d1d', secondary: '#fcd34d', pattern: 'crest' }, accent: '#fb7185' },
  { key: 'midnight-black', name: 'Midnight Black', description: 'Charcoal table with violet trim.', access: 'LEVEL', price: 0, minLevel: 3, felt: { base: '#1f2937', mid: '#111827', edge: '#030712', pattern: 'carbon' }, rim: { color: '#0b0f19', highlight: '#6d28d9', style: 'neon' }, cardBack: { primary: '#111827', secondary: '#a78bfa', pattern: 'stars' }, accent: '#a78bfa' },
  { key: 'ocean-teal', name: 'Ocean Teal', description: 'Teal water-silk felt.', access: 'COIN', price: 800, minLevel: 2, felt: { base: '#0f766e', mid: '#115e59', edge: '#042f2e', pattern: 'waves' }, rim: { color: '#6b5b45', highlight: '#b9a58a', style: 'driftwood' }, cardBack: { primary: '#0f766e', secondary: '#99f6e4', pattern: 'waves' }, accent: '#2dd4bf' },
  { key: 'golden-palace', name: 'Golden Palace', description: 'Gilded brocade for high rollers.', access: 'COIN', price: 1500, minLevel: 5, felt: { base: '#a16207', mid: '#78350f', edge: '#451a03', pattern: 'brocade' }, rim: { color: '#b8860b', highlight: '#fde68a', style: 'gold' }, cardBack: { primary: '#451a03', secondary: '#fde047', pattern: 'crest' }, accent: '#fde047' },
  { key: 'emerald-night', name: 'Emerald Night', description: 'Dark emerald felt with brass studs.', access: 'LEVEL', price: 0, minLevel: 10, felt: { base: '#047857', mid: '#064e3b', edge: '#022c22', pattern: 'weave' }, rim: { color: '#1c1917', highlight: '#d6a756', style: 'brass' }, cardBack: { primary: '#022c22', secondary: '#34d399', pattern: 'dots' }, accent: '#34d399' },
  {key:'royal-velvet',name:'Royal Velvet',description:'Deep purple velvet with a gold-trimmed rim.',access:'COIN',price:2000,minLevel:6,rarity:'EPIC',felt:{base:'#6d28d9',mid:'#4c1d95',edge:'#1e0a47',pattern:'velvet'},rim:{color:'#2e1065',highlight:'#e9b949',style:'gold'},cardBack:{primary:'#2e1065',secondary:'#f5c542',pattern:'crest'},accent:'#c4b5fd'},
  {key:'galaxy-night',name:'Galaxy Night',description:'A starry midnight sky under indigo felt.',access:'COIN',price:2400,minLevel:8,rarity:'EPIC',felt:{base:'#1e1b4b',mid:'#0f0c33',edge:'#04031a',pattern:'stars'},rim:{color:'#0b0b24',highlight:'#818cf8',style:'neon'},cardBack:{primary:'#0a0626',secondary:'#a78bfa',pattern:'stars'},accent:'#818cf8'},
  {key:'golden-sultan',name:'Golden Sultan',description:'Gleaming gold brocade fit for a sultan.',access:'COIN',price:5000,minLevel:12,rarity:'LEGENDARY',felt:{base:'#ca8a04',mid:'#854d0e',edge:'#3f1d04',pattern:'brocade'},rim:{color:'#92400e',highlight:'#fde047',style:'gold'},cardBack:{primary:'#2a1a02',secondary:'#fde047',pattern:'crest'},accent:'#fde047'},
  {key:'emerald-dragon',name:'Emerald Dragon',description:'Emerald felt guarded by a golden dragon rim.',access:'COIN',price:5500,minLevel:14,rarity:'LEGENDARY',felt:{base:'#059669',mid:'#065f46',edge:'#012a1f',pattern:'weave'},rim:{color:'#052e22',highlight:'#fbbf24',style:'gold'},cardBack:{primary:'#022c22',secondary:'#fbbf24',pattern:'dragon'},accent:'#34d399'},
  {key:'midnight-blue',name:'Midnight Blue',description:'Deep midnight blue felt with a silver rim.',access:'COIN',price:600,minLevel:2,rarity:'COMMON',felt:{base:'#1e3a8a',mid:'#172554',edge:'#0a1030',pattern:'weave'},rim:{color:'#0f172a',highlight:'#93c5fd',style:'silver'},cardBack:{primary:'#0f172a',secondary:'#93c5fd',pattern:'stars'},accent:'#93c5fd'},
  {key:'casino-royale',name:'Casino Royale',description:'Classic casino green with a red and gold rail.',access:'COIN',price:1400,minLevel:5,rarity:'RARE',felt:{base:'#0b6b3a',mid:'#064d2a',edge:'#032a17',pattern:'weave'},rim:{color:'#3b0a0a',highlight:'#f5c542',style:'gold'},cardBack:{primary:'#7f1d1d',secondary:'#f5c542',pattern:'crest'},accent:'#f5c542'},
  {key:'sakura-garden',name:'Sakura Garden',description:'Pink felt with drifting cherry blossoms.',access:'COIN',price:1500,minLevel:6,rarity:'RARE',felt:{base:'#9d3a64',mid:'#70264a',edge:'#3d1228',pattern:'velvet'},rim:{color:'#4a2a1e',highlight:'#fbcfe8',style:'walnut'},cardBack:{primary:'#831843',secondary:'#fbcfe8',pattern:'lace'},accent:'#fbcfe8'},
  {key:'arctic-ice',name:'Arctic Ice',description:'Frosted blue felt with falling snow.',access:'COIN',price:2700,minLevel:8,rarity:'EPIC',felt:{base:'#1d6f9a',mid:'#0f4c75',edge:'#06263d',pattern:'weave'},rim:{color:'#1e3a5f',highlight:'#7dd3fc',style:'silver'},cardBack:{primary:'#0b2a4a',secondary:'#7dd3fc',pattern:'stars'},accent:'#7dd3fc'},
  {key:'neon-city',name:'Neon City',description:'Night skyline glow in cyan and magenta.',access:'COIN',price:3000,minLevel:10,rarity:'EPIC',felt:{base:'#2a0f5c',mid:'#170838',edge:'#080320',pattern:'carbon'},rim:{color:'#0b0b24',highlight:'#22d3ee',style:'neon'},cardBack:{primary:'#0b0b1e',secondary:'#f472b6',pattern:'grid'},accent:'#22d3ee'},
  {key:'ruby-palace',name:'Ruby Palace',description:'Ruby brocade under rays of gold light.',access:'COIN',price:5800,minLevel:13,rarity:'LEGENDARY',felt:{base:'#b4123c',mid:'#7a0d2a',edge:'#3a0415',pattern:'brocade'},rim:{color:'#4a0a14',highlight:'#fcd34d',style:'gold'},cardBack:{primary:'#3b0707',secondary:'#fcd34d',pattern:'crest'},accent:'#fcd34d'},
  {key:'desert-gold',name:'Desert Gold',description:'Sunlit dunes with drifting golden sand.',access:'COIN',price:6000,minLevel:15,rarity:'LEGENDARY',felt:{base:'#c8872a',mid:'#8a5a17',edge:'#43290a',pattern:'brocade'},rim:{color:'#6b3f12',highlight:'#fde047',style:'gold'},cardBack:{primary:'#2a1a02',secondary:'#fde047',pattern:'crest'},accent:'#fde047'},
  {key:'volcano',name:'Volcano',description:'Black rock rim with rising embers.',access:'COIN',price:6400,minLevel:17,rarity:'LEGENDARY',felt:{base:'#7c1d0c',mid:'#4a0f06',edge:'#1c0502',pattern:'carbon'},rim:{color:'#1a0805',highlight:'#fb923c',style:'neon'},cardBack:{primary:'#2b0a05',secondary:'#fb923c',pattern:'dragon'},accent:'#fb923c'},
  {key:'royal-red-table',name:'Royal Red',description:'Red velvet with a golden crown.',access:'COIN',price:1500,minLevel:6,rarity:'EPIC',felt:{base:'#b91c1c',mid:'#7f1d1d',edge:'#3b0a0a',pattern:'velvet'},rim:{color:'#4a2a05',highlight:'#f5c542',style:'gold'},cardBack:{primary:'#3b0a0a',secondary:'#f5c542',pattern:'crest'},accent:'#fbbf24',image:'/store/themes/royal-red-table.png',badge:'NEW'},
  {key:'galaxy-blue',name:'Galaxy Blue',description:'Blue felt lit by lightning.',access:'COIN',price:2000,minLevel:8,rarity:'EPIC',felt:{base:'#1e40af',mid:'#172554',edge:'#0a1030',pattern:'stars'},rim:{color:'#0f172a',highlight:'#60a5fa',style:'neon'},cardBack:{primary:'#0a1030',secondary:'#60a5fa',pattern:'crest'},accent:'#60a5fa',image:'/store/themes/galaxy-blue.png',badge:'HOT'},
  {key:'royal-purple',name:'Royal Purple',description:'Purple velvet with a golden crown.',access:'COIN',price:5000,minLevel:13,rarity:'LEGENDARY',felt:{base:'#7e22ce',mid:'#581c87',edge:'#2e1065',pattern:'velvet'},rim:{color:'#3b1a05',highlight:'#fcd34d',style:'gold'},cardBack:{primary:'#2e1065',secondary:'#fcd34d',pattern:'crest'},accent:'#e9d5ff',image:'/store/themes/royal-purple.png'},
  {key:'wooden-classic',name:'Wooden Classic',description:'Warm wooden planks.',access:'COIN',price:300,minLevel:2,rarity:'COMMON',felt:{base:'#8a5a2e',mid:'#5b3a1e',edge:'#2e1a0a',pattern:'weave'},rim:{color:'#3b2312',highlight:'#a16a38',style:'walnut'},cardBack:{primary:'#2e1a0a',secondary:'#a16a38',pattern:'crest'},accent:'#fcd34d',image:'/store/themes/wooden-classic.png'},
  {key:'tropical-beach',name:'Tropical Beach',description:'Turquoise water and hibiscus flowers.',access:'COIN',price:800,minLevel:3,rarity:'RARE',felt:{base:'#0891b2',mid:'#0e7490',edge:'#164e63',pattern:'waves'},rim:{color:'#6b5b45',highlight:'#fde68a',style:'driftwood'},cardBack:{primary:'#164e63',secondary:'#fde68a',pattern:'crest'},accent:'#67e8f9',image:'/store/themes/tropical-beach.png'},
  {key:'marble-gold',name:'Marble Gold',description:'Black marble veined with gold.',access:'COIN',price:4500,minLevel:12,rarity:'LEGENDARY',felt:{base:'#27272a',mid:'#111113',edge:'#030303',pattern:'carbon'},rim:{color:'#3b2a05',highlight:'#f5c542',style:'gold'},cardBack:{primary:'#030303',secondary:'#f5c542',pattern:'crest'},accent:'#f5c542',image:'/store/themes/marble-gold.png'},
  {key:'ice-crystal',name:'Ice Crystal',description:'Frozen crystals on blue ice.',access:'COIN',price:2200,minLevel:9,rarity:'EPIC',felt:{base:'#38bdf8',mid:'#0369a1',edge:'#0c4a6e',pattern:'weave'},rim:{color:'#1e3a5f',highlight:'#e0f2fe',style:'silver'},cardBack:{primary:'#0c4a6e',secondary:'#e0f2fe',pattern:'crest'},accent:'#bae6fd',image:'/store/themes/ice-crystal.png'},
  {key:'cyber-neon',name:'Cyber Neon',description:'Magenta and cyan neon trim.',access:'COIN',price:1800,minLevel:7,rarity:'EPIC',felt:{base:'#1e2a78',mid:'#0a0f33',edge:'#04051a',pattern:'carbon'},rim:{color:'#0b0b24',highlight:'#e879f9',style:'neon'},cardBack:{primary:'#04051a',secondary:'#e879f9',pattern:'crest'},accent:'#22d3ee',image:'/store/themes/cyber-neon.png',badge:'NEW'},
  {key:'dragon-throne',name:'Dragon Throne',description:'Golden dragons guard a red throne.',access:'COIN',price:5500,minLevel:14,rarity:'LEGENDARY',felt:{base:'#b91c1c',mid:'#7a1010',edge:'#2a0505',pattern:'brocade'},rim:{color:'#4a2a05',highlight:'#fbbf24',style:'gold'},cardBack:{primary:'#2a0505',secondary:'#fbbf24',pattern:'crest'},accent:'#fbbf24',image:'/store/themes/dragon-throne.png'},
  {key:'mystic-night',name:'Mystic Night',description:'A crescent moon over a lantern city.',access:'COIN',price:1200,minLevel:5,rarity:'RARE',felt:{base:'#312e81',mid:'#1e1b4b',edge:'#0b0a2a',pattern:'stars'},rim:{color:'#1e1b4b',highlight:'#fbbf24',style:'gold'},cardBack:{primary:'#0b0a2a',secondary:'#fbbf24',pattern:'crest'},accent:'#fde68a',image:'/store/themes/mystic-night.png'},
  {key:'forest-garden',name:'Forest Garden',description:'Green leaves and pink blossoms.',access:'COIN',price:900,minLevel:4,rarity:'RARE',felt:{base:'#15803d',mid:'#14532d',edge:'#052e16',pattern:'weave'},rim:{color:'#3b2312',highlight:'#bef264',style:'walnut'},cardBack:{primary:'#052e16',secondary:'#bef264',pattern:'crest'},accent:'#bef264',image:'/store/themes/forest-garden.png'},
];

export const findTheme = (key, list = FALLBACK_THEMES) => list.find((t) => t.key === key) || list.find((t) => t.key === DEFAULT_THEME_KEY) || FALLBACK_THEMES[0];

/** CSS background-image for a card back, drawn with gradients only (no image files). */
export function cardBackImage(cb) {
  const a = cb.primary;
  const b = cb.secondary;
  switch (cb.pattern) {
    case 'stripes':
      return `repeating-linear-gradient(90deg, ${a} 0 5px, ${b}55 5px 7px)`;
    case 'dots':
      return `radial-gradient(circle at 50% 50%, ${b} 0 1.6px, transparent 2px) 0 0 / 8px 8px, ${a}`;
    case 'stars':
      return `radial-gradient(circle at 25% 25%, ${b} 0 1.2px, transparent 1.6px) 0 0 / 10px 10px, radial-gradient(circle at 75% 75%, ${b}aa 0 1px, transparent 1.4px) 0 0 / 10px 10px, ${a}`;
    case 'waves':
      return `repeating-radial-gradient(circle at 50% 120%, ${b}66 0 2px, transparent 2px 7px), ${a}`;
    case 'crest':
      return `radial-gradient(circle at 50% 50%, ${b} 0 4px, transparent 5px), repeating-conic-gradient(from 0deg at 50% 50%, ${b}55 0 15deg, transparent 15deg 30deg), ${a}`;
    case 'diamonds':
    default:
      return `repeating-linear-gradient(45deg, ${b}66 0 2px, transparent 2px 8px), repeating-linear-gradient(-45deg, ${b}66 0 2px, transparent 2px 8px), ${a}`;
  }
}

/** Map of CSS custom properties that restyle the felt, rim, card backs and accent. */
export function themeVars(theme) {
  const t = theme || FALLBACK_THEMES[0];
  return {
    '--felt-base': t.felt.base,
    '--felt-mid': t.felt.mid,
    '--felt-edge': t.felt.edge,
    '--rim-color': t.rim.color,
    '--rim-highlight': t.rim.highlight,
    '--theme-accent': t.accent,
    '--back-primary': t.cardBack.primary,
    '--back-secondary': t.cardBack.secondary,
    '--card-back-image': cardBackImage(t.cardBack),
  };
}

/** Writes the theme variables onto an element (document root by default). Returns the applied map. */
export function applyThemeVars(theme, el = typeof document !== 'undefined' ? document.documentElement : null) {
  const vars = themeVars(theme);
  if (el) {
    Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
    el.setAttribute('data-table-theme', theme?.key || DEFAULT_THEME_KEY);
  }
  return vars;
}

/** XP curve shared with the backend: total XP to complete level n. */
export const xpForLevel = (n) => (n <= 0 ? 0 : (100 * n * (n + 1)) / 2);
export const levelFromXp = (xp) => {
  let l = 1;
  while (xpForLevel(l) <= xp) l += 1;
  return l;
};
export const levelInfo = (xp, level) => {
  const lv = level || levelFromXp(xp);
  const xpFloor = xpForLevel(lv - 1);
  const xpNext = xpForLevel(lv);
  return { level: lv, xp, xpFloor, xpNext, xpIntoLevel: xp - xpFloor, xpForNext: xpNext - xpFloor, progress: Math.min(1, Math.max(0, (xp - xpFloor) / (xpNext - xpFloor))) };
};
