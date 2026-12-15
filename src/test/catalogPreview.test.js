import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import path from 'node:path';
import { hasPreview, FACE_PALETTE, SUIT_SCHEMES, SUIT_LIGHT, SUIT_DARK_CLUBS, NEW_KEYS, BACK_RARITY } from '../utils/cosmetics';
import { FALLBACK_THEMES } from '../utils/themes';

const req = createRequire(import.meta.url);
const catalog = req(path.resolve(process.cwd(), '../backend/src/modules/store/catalog.js'));
const items = catalog.STORE_ITEMS;

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('store catalog previews (player app)', () => {
  it('has unique item ids', () => {
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
  });

  it('every catalog item has a preview definition so no tile renders blank', () => {
    const missing = items.filter((i) => !hasPreview(i, FALLBACK_THEMES)).map((i) => i.key);
    expect(missing).toEqual([]);
  });

  it('NEW_KEYS match the backend and the new items cover every rarity per group', () => {
    expect(NEW_KEYS).toEqual([...catalog.NEW_KEYS, ...catalog.NEW_KEYS_IMAGES]);
    for (const type of ['CARD_BACK', 'CARD_FACE', 'TABLE_THEME']) {
      const fresh = items.filter((i) => i.type === type && NEW_KEYS.includes(i.key));
      expect(fresh.length).toBeGreaterThanOrEqual(6);
      expect(fresh.filter((i) => i.rarity === 'EPIC').length).toBeGreaterThanOrEqual(2);
      expect(fresh.filter((i) => i.rarity === 'LEGENDARY').length).toBeGreaterThanOrEqual(2);
      fresh.forEach((i) => { expect(i.price).toBeGreaterThan(0); expect(i.minLevel).toBeGreaterThanOrEqual(1); });
    }
    items.filter((i) => i.type === 'CARD_BACK' && NEW_KEYS.includes(i.key)).forEach((i) => expect(BACK_RARITY[i.key]).toBe(i.rarity));
  });

  it('new face styles keep rank and suit readable (contrast) for both suit schemes', () => {
    for (const [style, { bg, dark }] of Object.entries(FACE_PALETTE)) {
      for (const key of Object.keys(SUIT_SCHEMES)) {
        const cols = Object.values(dark ? SUIT_LIGHT[key] : { ...SUIT_SCHEMES[key], clubs: SUIT_DARK_CLUBS[key] });
        cols.forEach((c) => expect(contrast(c, bg), `${style} ${key} ${c}`).toBeGreaterThanOrEqual(dark ? 4.5 : 3));
      }
    }
  });
});
