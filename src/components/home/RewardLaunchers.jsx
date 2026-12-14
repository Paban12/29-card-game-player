import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGift, faXmark } from '@fortawesome/free-solid-svg-icons';
import { openDailyModal } from '../../features/rewards/rewardsSlice';
import { fetchSpin } from '../../features/missions/missionsSlice';
import { formatCountdown } from '../../utils/rank';
import { useNow } from './HomeWidgets';
import LuckySpin from './LuckySpin';

/** Small prize wheel icon for the launcher tile. */
function WheelIcon({ size = 40 }) {
  const colors = ['#b8260f', '#0f6b55', '#8a6a10', '#1d4f9a', '#7a1f9a', '#2a8f1e'];
  const r = 18;
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="21" fill="#7a5410" stroke="#ffd56a" strokeWidth="2" />
      {colors.map((c, i) => {
        const a0 = (i * 60 * Math.PI) / 180; const a1 = ((i + 1) * 60 * Math.PI) / 180;
        const p = (a) => `${22 + r * Math.sin(a)} ${22 - r * Math.cos(a)}`;
        return <path key={c} d={`M22 22 L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`} fill={c} />;
      })}
      <circle cx="22" cy="22" r="5" fill="#ffd56a" />
      <path d="M22 1 L26 7 L18 7 Z" fill="#ffd56a" />
    </svg>
  );
}

/** Spin wheel inside a modal. */
export function SpinModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // page behind does not scroll; the modal does
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  // Portal to <body>: page-transition transforms would otherwise trap a fixed overlay inside the page.
  return createPortal(
    <div className="nx-modal-overlay" onClick={onClose}>
      <div className="nx-modal" role="dialog" aria-modal="true" aria-label="Lucky spin" onClick={(e) => e.stopPropagation()} data-testid="spin-modal">
        <button type="button" className="nx-modal__close" aria-label="Close" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></button>
        <LuckySpin />
      </div>
    </div>,
    document.body,
  );
}

/** Two tiles in one row: Daily reward (opens the claim modal) and Lucky spin (opens the wheel modal). */
export default function RewardLaunchers({ daily }) {
  const dispatch = useDispatch();
  const spin = useSelector((s) => s.missions?.spin);
  const now = useNow(1000);
  const [spinOpen, setSpinOpen] = useState(false);
  useEffect(() => { dispatch(fetchSpin()); }, [dispatch]);

  const dailyLeft = daily?.nextClaimAt ? new Date(daily.nextClaimAt).getTime() - now : 0;
  const spinLeft = spin?.nextSpinAt ? new Date(spin.nextSpinAt).getTime() - now : 0;
  const canClaim = !!daily?.canClaim;
  const canSpin = !!spin?.canSpin;

  return (
    <>
      <div className="nx-launch" data-testid="reward-launchers">
        <button type="button" className={`nx-panel nx-launch__tile ${canClaim ? 'is-ready' : ''}`} onClick={() => dispatch(openDailyModal())} data-testid="daily-card">
          <FontAwesomeIcon icon={faGift} className="nx-launch__icon nx-launch__icon--gift" />
          <span className="nx-launch__text">
            <b>Daily reward</b>
            <small data-testid="daily-countdown">{canClaim ? `${daily.todayReward} coins ready` : `Next in ${formatCountdown(dailyLeft)}`}</small>
          </span>
          <span className={`nx-launch__cta ${canClaim ? 'nx-launch__cta--gold' : ''}`}>{canClaim ? 'Claim' : 'View'}</span>
        </button>
        <button type="button" className={`nx-panel nx-launch__tile ${canSpin ? 'is-ready' : ''}`} onClick={() => setSpinOpen(true)} data-testid="spin-launcher">
          <span className="nx-launch__icon"><WheelIcon /></span>
          <span className="nx-launch__text">
            <b>Lucky spin</b>
            <small>{canSpin ? '1 free spin today' : spin?.nextSpinAt ? `Next in ${formatCountdown(spinLeft)}` : 'Come back tomorrow'}</small>
          </span>
          <span className={`nx-launch__cta ${canSpin ? 'nx-launch__cta--gold' : ''}`}>{canSpin ? 'Spin' : 'View'}</span>
        </button>
      </div>
      <SpinModal open={spinOpen} onClose={() => setSpinOpen(false)} />
    </>
  );
}
