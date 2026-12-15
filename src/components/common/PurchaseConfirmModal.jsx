import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CoinIcon } from '../art/Art';
import { useBodyLock } from '../../utils/useBodyLock';

const fmt = (n) => Number(n || 0).toLocaleString('en-US');

/**
 * One confirmation for every purchase (card backs, faces, suit colours, table themes).
 * Fixed-size, fits the screen with no inner scrolling; rendered in a portal and locks the page behind it.
 * `item` = { name, price, kind?, rarity?, preview } where preview is a small node (scaled by CSS).
 */
export default function PurchaseConfirmModal({ open, item, balance = 0, busy = false, error = null, onConfirm, onCancel, onGetCoins }) {
  const cancelRef = useRef(null);
  useBodyLock(open);
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onCancel?.(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener && opener.focus) opener.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  if (!open || !item) return null;
  const price = item.price || 0;
  const coins = typeof balance === 'number' ? balance : 0;
  const short = price > coins;
  return createPortal(
    <div className="pm-overlay" onClick={() => !busy && onCancel?.()}>
      <div className={`pm ${item.rarity ? `pm--${item.rarity.toLowerCase()}` : ''}`} data-rarity={item.rarity || undefined} role="dialog" aria-modal="true" aria-labelledby="pm-title" data-testid="purchase-modal" onClick={(e) => e.stopPropagation()}>
        <h3 id="pm-title">Buy {item.name}?</h3>
        <div className="pm__preview" data-testid="pm-preview" aria-hidden="true">{item.preview}</div>
        <div className="pm__name">
          <b>{item.name}</b>
          {item.kind && <span className="pm__kind">{item.kind}</span>}
          {item.rarity && <span className={`rarity rarity--${item.rarity.toLowerCase()}`} data-testid="pm-rarity">{item.rarity}</span>}
        </div>
        <dl className="pm__rows">
          <div><dt>Price</dt><dd data-testid="pm-price"><CoinIcon size={14} /> {fmt(price)} coins</dd></div>
          <div><dt>Your balance</dt><dd data-testid="pm-balance">{fmt(coins)}</dd></div>
          <div className={short ? 'is-bad' : ''}><dt>Balance after</dt><dd data-testid="pm-after">{short ? '-' : fmt(coins - price)}</dd></div>
        </dl>
        {short && (
          <div className="pm__poor" data-testid="insufficient" role="alert">
            <b>Not enough coins</b>
            <span>You need {fmt(price - coins)} more.</span>
            {onGetCoins && <button type="button" className="pm__link" onClick={onGetCoins}>Collect your daily reward</button>}
          </div>
        )}
        {error && !short && <div className="error-text pm__err" role="alert">{error}</div>}
        <div className="pm__actions">
          <button type="button" ref={cancelRef} className="btn btn--ghost" disabled={busy} onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn--primary" disabled={busy || short} aria-busy={busy} onClick={onConfirm}>{busy ? 'Please wait...' : 'Confirm'}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
