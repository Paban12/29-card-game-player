import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBagShopping } from '@fortawesome/free-solid-svg-icons';
import { PageHeader, StateBox } from '../components/common/Common';
import PurchaseConfirmModal from '../components/common/PurchaseConfirmModal';
import { useBodyLock } from '../utils/useBodyLock';
import CoinChip from '../components/rewards/CoinChip';
import CoinBurst from '../components/rewards/CoinBurst';
import { ItemTile, PriceTag, StorePreview, Swatch, TABS } from '../components/store/StoreParts';
import { buyItem, clearPurchase, equipItem, fetchStore, selectStore } from '../features/store/storeSlice';
import { fetchWallet, selectBalance } from '../features/wallet/walletSlice';
import { openDailyModal } from '../features/rewards/rewardsSlice';
import { selectThemeList } from '../features/themes/themesSlice';
import { RARITY_COLOR, NEW_KEYS } from '../utils/cosmetics';

const RARITY_TABS = ['ALL', 'COMMON', 'RARE', 'EPIC', 'LEGENDARY'];

/** Cosmetics store: card backs, faces, suit colours and table themes, bought with coins. */
export default function Store() {
  const dispatch = useDispatch();
  const { items, selected, level, loading, loaded, busy, error, lastPurchase } = useSelector(selectStore);
  const balance = useSelector(selectBalance);
  const themeList = useSelector(selectThemeList);
  const [tab, setTab] = useState('CARD_BACK');
  const [rarity, setRarity] = useState('ALL');
  const [pickedKey, setPickedKey] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [revealKey, setRevealKey] = useState(null);
  const [newestFirst, setNewestFirst] = useState(false);

  useEffect(() => { dispatch(fetchStore()); dispatch(fetchWallet()); }, [dispatch]);

  const list = useMemo(() => {
    const l = items.filter((i) => i.type === tab && (rarity === 'ALL' || i.rarity === rarity));
    if (!newestFirst) return l;
    const age = (i) => NEW_KEYS.indexOf(i.key); // later in NEW_KEYS = newer; items outside it keep their order after the new ones
    return [...l].sort((a, b) => (age(b) >= 0) - (age(a) >= 0) || age(b) - age(a));
  }, [items, tab, rarity, newestFirst]);
  const picked = useMemo(() => items.find((i) => i.key === pickedKey && i.type === tab) || null, [items, pickedKey, tab]);
  const revealed = items.find((i) => i.key === revealKey) || null;
  useBodyLock(!!revealed);
  const coins = typeof balance === 'number' ? balance : 0;

  useEffect(() => {
    if (lastPurchase) { setRevealKey(lastPurchase.key); dispatch(clearPurchase()); }
  }, [lastPurchase, dispatch]);

  const buy = async () => {
    if (!picked) return;
    const r = await dispatch(buyItem(picked.key));
    if (!r.error) setConfirm(false);
  };
  const equip = (key) => dispatch(equipItem(key));

  let action = null;
  if (picked) {
    if (picked.equipped) action = <button type="button" className="btn btn--ghost btn--block" disabled>Equipped</button>;
    else if (picked.owned) action = <button type="button" className="btn btn--primary btn--block" disabled={busy === picked.key} onClick={() => equip(picked.key)}>Equip</button>;
    else if (picked.locked) action = <button type="button" className="btn btn--ghost btn--block" disabled>Unlocks at level {picked.minLevel}</button>;
    else action = <button type="button" className="btn btn--primary btn--block" disabled={busy === picked.key} onClick={() => setConfirm(true)}>Buy for {picked.price.toLocaleString('en-US')} coins</button>;
  }

  return (
    <div className="store-page">
      <PageHeader title="Store" icon={faBagShopping} />
      <div className="row row--between" style={{ marginBottom: 10 }}>
        <span className="muted">Level {level}. Preview before you buy.</span>
        <CoinChip />
      </div>

      <div className="store-tabs" role="tablist" aria-label="Store categories">
        {TABS.map((t) => (
          <button key={t.type} type="button" role="tab" id={`tab-${t.type}`} aria-selected={tab === t.type} className={`store-tab ${tab === t.type ? 'store-tab--on' : ''}`} onClick={() => { setTab(t.type); setPickedKey(null); }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="store-tabs store-tabs--rarity" role="group" aria-label="Filter by rarity">
        {RARITY_TABS.map((r) => (
          <button key={r} type="button" aria-pressed={rarity === r} data-testid={`rarity-${r.toLowerCase()}`} className={`store-tab store-tab--rarity store-tab--${r.toLowerCase()} ${rarity === r ? 'store-tab--on' : ''}`} onClick={() => { setRarity(r); setPickedKey(null); }}>{r === 'ALL' ? 'All' : r[0] + r.slice(1).toLowerCase()}</button>
        ))}
      </div>

      <label className="store-sort"><input type="checkbox" checked={newestFirst} onChange={(e) => setNewestFirst(e.target.checked)} data-testid="sort-newest" /> Newest first</label>

      {error && <div className="error-text" role="alert">{error}</div>}
      <StateBox loading={loading && !loaded} empty={loaded && !list.length} emptyText="Nothing in this category yet">
        <StorePreview item={picked} selected={selected} themeList={themeList} />
        {picked && (
          <div className="card-panel store-detail" style={{ '--rarity': RARITY_COLOR[picked.rarity] }} data-testid="store-detail">
            <div className="row row--between">
              <b>{picked.name}</b>
              <span className={`rarity rarity--${picked.rarity.toLowerCase()}`}>{picked.rarity}</span>
            </div>
            <p className="muted" style={{ margin: '4px 0 8px' }}>{picked.description}</p>
            <div className="row row--between" style={{ marginBottom: 10 }}><PriceTag item={picked} />{picked.owned && !picked.equipped && <span className="chip chip--ok">Owned</span>}</div>
            {action}
          </div>
        )}
        <div className="store-grid" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {list.map((it, i) => (
            <div key={it.key} className="store-grid__cell" style={{ '--i': i }}>
              <ItemTile item={it} active={picked?.key === it.key} onPick={(x) => setPickedKey(x.key)} />
            </div>
          ))}
        </div>
      </StateBox>

      <PurchaseConfirmModal
        open={confirm && !!picked}
        item={picked && { name: picked.name, price: picked.price, rarity: picked.rarity, kind: TABS.find((x) => x.type === picked.type)?.label, preview: <Swatch item={picked} wide /> }}
        balance={coins}
        busy={busy === picked?.key}
        error={confirm ? error : null}
        onConfirm={buy}
        onCancel={() => setConfirm(false)}
        onGetCoins={() => { setConfirm(false); dispatch(openDailyModal()); }}
      />

      {revealed && createPortal(
        <div className="overlay" onClick={() => setRevealKey(null)}>
          <div className="modal reveal" role="dialog" aria-modal="true" aria-labelledby="reveal-title" data-testid="purchase-success" style={{ '--rarity': RARITY_COLOR[revealed.rarity] }} onClick={(e) => e.stopPropagation()}>
            <CoinBurst count={16} />
            <h3 id="reveal-title">Unlocked!</h3>
            <div className="reveal__item"><ItemTile item={revealed} active={false} onPick={() => {}} /><span className="reveal__shine" aria-hidden="true" /></div>
            <p className="muted">{revealed.name} is now yours.</p>
            <div className="grid-2">
              <button type="button" className="btn btn--ghost" onClick={() => setRevealKey(null)}>Later</button>
              <button type="button" className="btn btn--primary" onClick={() => { equip(revealed.key); setRevealKey(null); }}>Equip now</button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
