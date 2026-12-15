import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import PlayingCard from '../components/game/PlayingCard';
import { Swatch, ItemTile } from '../components/store/StoreParts';
import { backVars, backRarity, BACK_DESIGNS, FACE_STYLES, hasPreview } from '../utils/cosmetics';
import { FALLBACK_THEMES } from '../utils/themes';

const req = createRequire(import.meta.url);
const catalog = req(path.resolve(process.cwd(), '../backend/src/modules/store/catalog.js'));
const art = catalog.STORE_ITEMS.filter((i) => catalog.NEW_KEYS_IMAGES.includes(i.key));
const RANKS = ['7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const roots = [path.resolve(process.cwd(), 'public'), path.resolve(process.cwd(), '../admin-app/public')];

describe('artwork store items', () => {
  it('has 9 backs, 4 faces and 11 themes with unique keys', () => {
    expect(art.filter((i) => i.type === 'CARD_BACK')).toHaveLength(9);
    expect(art.filter((i) => i.type === 'CARD_FACE')).toHaveLength(4);
    expect(art.filter((i) => i.type === 'TABLE_THEME')).toHaveLength(11);
    expect(new Set(catalog.STORE_ITEMS.map((i) => i.key)).size).toBe(catalog.STORE_ITEMS.length);
  });

  it('every asset file exists in both apps and stays small', () => {
    const files = [];
    art.forEach((i) => {
      if (i.config.image) files.push(i.config.image);
      if (i.config.strip) files.push(i.config.strip);
      if (i.type === 'CARD_FACE') RANKS.forEach((r) => files.push(`${i.config.art}${r}.png`));
    });
    expect(files.length).toBeGreaterThan(40);
    roots.forEach((root) => files.forEach((f) => {
      const p = path.join(root, f);
      expect(fs.existsSync(p), p).toBe(true);
      expect(fs.statSync(p).size, p).toBeLessThan(60 * 1024);
    }));
  });

  it('every item is drawable in the player app', () => {
    art.forEach((i) => expect(hasPreview(i, FALLBACK_THEMES), i.key).toBe(true));
  });

  it('a PNG back is used as the card back image, with its rarity', () => {
    const v = backVars('golden-sultan-back');
    expect(v['--cos-back-image']).toMatch(/store\/backs\/golden-sultan-back\.png/);
    expect(backRarity('golden-sultan-back')).toBe('legendary');
    render(<PlayingCard faceDown back="neon-wave" />);
    expect(screen.getByTestId('card-back').style.getPropertyValue('--cos-back-image')).toContain('neon-wave.png');
    expect(Object.keys(BACK_DESIGNS)).toContain('emerald-dragon-back');
  });

  it('an illustrated face keeps rank and suit as text on every card', () => {
    expect(FACE_STYLES['royal-castle']).toBe('castle');
    ['7H', '10D', 'JC', 'KS', 'AH'].forEach((c) => {
      const { unmount } = render(<PlayingCard card={c} face="royal-castle" display />);
      const el = screen.getByLabelText(/of/);
      expect(el).toHaveAttribute('data-face', 'castle');
      expect(el.querySelector('.pcard__art')).not.toBeNull();
      expect(el.querySelectorAll('.pcard__corner')).toHaveLength(2);
      expect(el.querySelector('.pcard__corner').textContent).toContain(c.slice(0, -1));
      unmount();
    });
  });

  it('store tiles show the artwork and the catalog badge', () => {
    const face = { ...art.find((i) => i.key === 'ocean-kingdom'), rarity: 'LEGENDARY', owned: false, locked: false };
    const { container } = render(<><Swatch item={face} /><Swatch item={face} wide /></>);
    expect(container.querySelector('img.art-hero').getAttribute('src')).toContain('ocean-kingdom-hero.png');
    expect(container.querySelector('img.art-strip').getAttribute('src')).toContain('ocean-kingdom-strip.png');
    const hot = { ...art.find((i) => i.key === 'galaxy-blue'), owned: false, locked: false };
    render(<ItemTile item={hot} onPick={() => {}} />);
    expect(screen.getByTestId('badge-galaxy-blue')).toHaveTextContent('HOT');
    expect(document.querySelector('img.theme-art')).not.toBeNull();
  });
});
