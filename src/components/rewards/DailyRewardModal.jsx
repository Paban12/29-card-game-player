import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { CoinIcon, TreasureChest } from '../art/Art';
import CoinBurst, { useEscape } from './CoinBurst';
import { claimDaily, closeDailyModal, selectRewards } from '../../features/rewards/rewardsSlice';
import { fetchWallet } from '../../features/wallet/walletSlice';
import { useBodyLock } from '../../utils/useBodyLock';

/** Auto-shown modal with the 7-day ladder; today's card is highlighted and claimable once per day. */
export default function DailyRewardModal() {
  const dispatch = useDispatch();
  const { status, modalOpen, claiming, claimResult } = useSelector(selectRewards);
  const btn = useRef(null);
  const close = () => dispatch(closeDailyModal());
  useEscape(modalOpen, close);
  useBodyLock(!!modalOpen && !!status);
  useEffect(() => { if (modalOpen && btn.current) btn.current.focus(); }, [modalOpen]);
  if (!modalOpen || !status) return null;
  const claimed = !!claimResult?.claimed || !status.canClaim;
  const onClaim = async () => {
    const r = await dispatch(claimDaily());
    if (!r.error) {
      dispatch(fetchWallet());
      if (r.payload?.claimed) toast.success(`+${r.payload.reward} coins!`, { toastId: 'daily-claimed' });
    }
  };
  return (
    <div className="overlay" onClick={close}>
      <div className="modal daily" role="dialog" aria-modal="true" aria-labelledby="daily-title" onClick={(e) => e.stopPropagation()}>
        <div className="daily__hero">
          <TreasureChest size={88} open={claimed} />
          {claimResult?.claimed && <CoinBurst />}
        </div>
        <h3 id="daily-title">Daily reward</h3>
        <p className="muted" style={{ margin: '0 0 10px' }}>
          {claimed ? 'Come back tomorrow to keep your streak going.' : `Day ${status.streakDay} of 7. Don't miss a day or the streak resets.`}
        </p>
        <ol className="daily__ladder" aria-label="Seven day reward ladder">
          {status.week.map((d) => (
            <li key={d.day} className={`daily__day daily__day--${d.state} ${d.day === 7 ? 'daily__day--big' : ''}`} aria-current={d.state === 'today' ? 'step' : undefined} data-testid={`daily-day-${d.day}`} data-state={d.state}>
              <span className="daily__label">Day {d.day}</span>
              <CoinIcon size={d.day === 7 ? 34 : 26} />
              <b>{d.reward}</b>
              {d.state === 'claimed' && <span className="daily__check" aria-label="Claimed">&#10003;</span>}
            </li>
          ))}
        </ol>
        {claimResult?.claimed && <div className="daily__won" role="status">You received <b>{claimResult.reward}</b> coins</div>}
        <div className="grid-2" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn--ghost" onClick={close}>{claimed ? 'Close' : 'Later'}</button>
          <button type="button" ref={btn} className="btn btn--primary" disabled={claiming || claimed} onClick={onClaim}>
            {claiming ? 'Claiming...' : claimed ? 'Claimed' : `Claim ${status.todayReward} coins`}
          </button>
        </div>
      </div>
    </div>
  );
}
