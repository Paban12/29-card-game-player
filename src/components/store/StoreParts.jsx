import { CoinIcon } from '../art/Art';
import PlayingCard from '../game/PlayingCard';
import { themeVars } from '../../utils/themes';
import { SUIT_SCHEMES, RARITY_COLOR, NEW_KEYS } from '../../utils/cosmetics';
import { SUIT_SYMBOL } from '../../utils/cards';

export const TABS = [
  { type: 'CARD_BACK', label: 'Card Backs' },
  { type: 'CARD_FACE', label: 'Card Faces' },
  { type: 'SUIT_COLORS', label: 'Suit Colours' },
  { type: 'TABLE_THEME', label: 'Table Themes' },
];

const HAND = ['JH', '9S', 'AD', 'KC', '10H'];

/** Item payload -> the cosmetic props it changes (everything else stays as equipped). */
export function previewProps(item, selected) {
  const out = { back: selected.CARD_BACK, face: selected.CARD_FACE, suits: selected.SUIT_COLORS, theme: null };
  if (!item) return out;
  if (item.type === 'CARD_BACK') out.back = item.key;
  if (item.type === 'CARD_FACE') out.face = item.key;
  if (item.type === 'SUIT_COLORS') out.suits = item.key;
  if (item.type === 'TABLE_THEME') out.theme = item;
  return out;
}

/** Fanned hand + a face-down card on felt, with the previewed item applied. */
export function StorePreview({ item, selected, themeList = [] }) {
  const p = previewProps(item, selected);
  const themeCfg = p.theme?.config || themeList.find((t) => t.key === selected.TABLE_THEME);
  const vars = themeCfg?.felt ? themeVars({ ...themeCfg, key: item?.key }) : {};
  return (
    <div className="store-preview" style={vars} data-testid="store-preview" data-back={p.back} data-face={p.face} data-suits={p.suits} role="img" aria-label={`Preview of ${item?.name || 'your current cosmetics'}`}>
      <div className="store-preview__felt" aria-hidden="true" />
      <div className="store-preview__hand" aria-hidden="true">
        {HAND.map((c, i) => (
          <span key={c} className="store-preview__slot" style={{ '--rot': `${(i - 2) * 7}deg`, '--dy': `${Math.abs(i - 2) * 4}px` }}>
            <PlayingCard card={c} face={p.face} suits={p.suits} display />
          </span>
        ))}
      </div>
      <div className="store-preview__deck" aria-hidden="true">
        <PlayingCard faceDown back={p.back} small />
      </div>
    </div>
  );
}

/** Small visual swatch for one catalog item. */
export function Swatch({ item, wide = false }) {
  if (item.type === 'CARD_BACK') return <PlayingCard faceDown back={item.key} small />;
  if (item.type === 'CARD_FACE' && item.config?.image) return <img className={wide ? 'art-strip' : 'art-hero'} src={wide ? item.config.strip : item.config.image} alt="" data-testid={`art-${item.key}`} />;
  if (item.type === 'CARD_FACE') return <PlayingCard card="AS" face={item.key} small display />;
  if (item.type === 'SUIT_COLORS') {
    const s = SUIT_SCHEMES[item.key] || item.config || {};
    return (
      <span className="suit-swatch" aria-hidden="true">
        {[['H', s.hearts], ['D', s.diamonds], ['C', s.clubs], ['S', s.spades]].map(([k, c]) => <i key={k} style={{ color: c }}>{SUIT_SYMBOL[k]}</i>)}
      </span>
    );
  }
  const f = item.config?.felt;
  if (item.config?.image) return <img className="theme-art" src={item.config.image} alt="" data-testid={`art-${item.key}`} />;
  return <span className="theme-swatch" aria-hidden="true" data-fx={item.key} style={{ '--sw-felt': f ? `radial-gradient(circle at 50% 40%, ${f.base}, ${f.mid} 65%, ${f.edge})` : '#0b5a3a', borderColor: item.config?.rim?.highlight }} />;
}

export function PriceTag({ item }) {
  if (item.owned) return <span className="price-tag price-tag--owned">Owned</span>;
  if (!item.price) return <span className="price-tag price-tag--free">{item.locked ? `Level ${item.minLevel}` : 'Free'}</span>;
  return (
    <span className="price-tag" aria-label={`${item.price} coins`}>
      <CoinIcon size={14} /> {item.price.toLocaleString('en-US')}
    </span>
  );
}

export const isNewItem = (item) => NEW_KEYS.includes(item.key);
/** NEW, POPULAR or HOT: the catalog badge when the item has one, else NEW for the newest keys. */
export const itemBadge = (item) => item.config?.badge || (isNewItem(item) ? 'NEW' : null);

export function ItemTile({ item, active, onPick }) {
  const color = RARITY_COLOR[item.rarity] || RARITY_COLOR.COMMON;
  return (
    <button
      type="button"
      className={`store-item store-item--${item.rarity.toLowerCase()} ${active ? 'store-item--active' : ''} ${item.locked ? 'store-item--locked' : ''}`}
      style={{ '--rarity': color }}
      aria-pressed={active}
      aria-label={`${item.name}, ${item.rarity.toLowerCase()}${itemBadge(item) ? `, ${itemBadge(item).toLowerCase()}` : ''}${item.equipped ? ', equipped' : item.owned ? ', owned' : item.locked ? `, requires level ${item.minLevel}` : `, ${item.price} coins`}`}
      data-testid={`item-${item.key}`}
      onClick={() => onPick(item)}
    >
      {itemBadge(item) && <span className={`store-item__new store-item__new--${itemBadge(item).toLowerCase()}`} data-testid={`${itemBadge(item) === 'NEW' ? 'new' : 'badge'}-${item.key}`}>{itemBadge(item)}</span>}
      <span className="store-item__art"><Swatch item={item} /></span>
      <span className="store-item__name">{item.name}</span>
      <span className="store-item__meta">
        <PriceTag item={item} />
        {item.equipped && <span className="chip chip--ok">Equipped</span>}
        {item.locked && !item.owned && <span className="chip chip--lock">Lv {item.minLevel}</span>}
      </span>
    </button>
  );
}
