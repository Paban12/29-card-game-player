import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { CardBackSample, CoinIcon, ThemeThumb } from '../art/Art';
import { buyTheme, selectThemeKey, selectThemes } from '../../features/themes/themesSlice';
import { fetchWallet, selectBalance } from '../../features/wallet/walletSlice';
import { openDailyModal } from '../../features/rewards/rewardsSlice';
import PurchaseConfirmModal from '../common/PurchaseConfirmModal';

const accessText = (t) => (t.access === 'FREE' ? 'Free' : t.access === 'LEVEL' ? `Unlocks at level ${t.minLevel}` : `${t.price} coins${t.minLevel > 1 ? ` - level ${t.minLevel}` : ''}`);

/** Grid of themes with live thumbnails. `onPreview` lets callers (PreviewTable) apply a theme locally without the server. */
export default function ThemePicker({ onPreview, previewKey = null }) {
  const dispatch = useDispatch();
  const { list, selected, busy } = useSelector(selectThemes);
  const balance = useSelector(selectBalance);
  const [buying, setBuying] = useState(null);
  const buy = async (t) => {
    const r = await dispatch(buyTheme(t.key));
    if (!r.error) {
      dispatch(fetchWallet());
      setBuying(null);
      toast.success(`${t.name} unlocked`, { toastId: `buy-${t.key}` });
    }
  };
  const act = async (t) => {
    if (t.owned) {
      const r = await dispatch(selectThemeKey(t.key));
      if (!r.error) toast.success(`${t.name} selected`, { toastId: `theme-${t.key}` });
      return;
    }
    if (t.price > 0) setBuying(t); // always confirm a paid purchase in the shared modal
    else buy(t);
  };
  return (
    <>
    <ul className="theme-grid" aria-label="Table themes">
      {list.map((t) => {
        const isSel = t.key === selected;
        const locked = !t.owned && (t.access === 'LEVEL' || t.levelOk === false);
        return (
          <li key={t.key} className={`theme-card ${isSel ? 'theme-card--on' : ''} ${previewKey === t.key ? 'theme-card--preview' : ''}`} data-testid={`theme-${t.key}`}>
            <button type="button" className="theme-card__thumb" aria-label={`Preview ${t.name}`} onClick={() => onPreview && onPreview(t)}>
              <ThemeThumb theme={t} width={150} selected={isSel} />
            </button>
            <div className="theme-card__row">
              <b>{t.name}</b>
              <CardBackSample theme={t} width={18} />
            </div>
            <div className="muted theme-card__desc">{t.description}</div>
            <div className="theme-card__foot">
              <span className="pill">{t.access === 'COIN' && !t.owned && <CoinIcon size={14} />} {t.owned ? 'Owned' : accessText(t)}</span>
              {isSel ? (
                <span className="pill pill--gold" data-testid={`selected-${t.key}`}>In use</span>
              ) : (
                <button type="button" className="btn btn--primary btn--sm" disabled={busy === t.key || locked} onClick={() => act(t)}>
                  {t.owned ? 'Use' : locked ? 'Locked' : 'Buy'}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
    <PurchaseConfirmModal
      open={!!buying}
      item={buying && { name: buying.name, price: buying.price, kind: 'Table theme', preview: <ThemeThumb theme={buying} width={120} /> }}
      balance={balance}
      busy={!!buying && busy === buying.key}
      onConfirm={() => buy(buying)}
      onCancel={() => setBuying(null)}
      onGetCoins={() => { setBuying(null); dispatch(openDailyModal()); }}
    />
    </>
  );
}
