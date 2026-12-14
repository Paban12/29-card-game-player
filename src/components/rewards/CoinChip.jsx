import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CoinIcon } from '../art/Art';
import useCountUp from '../../utils/useCountUp';
import { selectWallet } from '../../features/wallet/walletSlice';

/** Coin balance chip: count-up animation on change and a +/- delta flyout. Links to the wallet page. */
export default function CoinChip({ to = '/wallet', compact = false }) {
  const { balance, lastDelta } = useSelector(selectWallet);
  const shown = useCountUp(balance ?? 0);
  const [flash, setFlash] = useState(null);
  const lastAt = useRef(0);
  useEffect(() => {
    if (!lastDelta || lastDelta.at === lastAt.current || !lastDelta.delta) return undefined;
    lastAt.current = lastDelta.at;
    setFlash(lastDelta.delta);
    const t = setTimeout(() => setFlash(null), 1800);
    return () => clearTimeout(t);
  }, [lastDelta]);
  const text = balance === null ? '--' : shown.toLocaleString('en-US');
  const inner = (
    <>
      <CoinIcon size={compact ? 20 : 24} spin={flash !== null && flash > 0} />
      <span className="coin-chip__value" data-testid="coin-balance" aria-live="polite" aria-atomic="true">{text}</span>
      {flash !== null && (
        <span className={`coin-chip__delta ${flash > 0 ? 'coin-chip__delta--up' : 'coin-chip__delta--down'}`} data-testid="coin-delta">{flash > 0 ? '+' : ''}{flash}</span>
      )}
    </>
  );
  const label = `Coin balance ${balance === null ? 'loading' : balance}`;
  return to ? (
    <Link to={to} className={`coin-chip ${compact ? 'coin-chip--compact' : ''}`} aria-label={label}>{inner}</Link>
  ) : (
    <span className={`coin-chip ${compact ? 'coin-chip--compact' : ''}`} aria-label={label}>{inner}</span>
  );
}
