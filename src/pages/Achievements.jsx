import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { PageHeader, StateBox } from '../components/common/Common';
import { AchievementBadge, CoinIcon } from '../components/art/Art';
import { LevelPanel } from '../components/rewards/LevelPanel';
import { claimAchievement, fetchAchievements, selectAchievements } from '../features/achievements/achievementsSlice';
import { fetchWallet } from '../features/wallet/walletSlice';
import { fetchLevel } from '../features/level/levelSlice';

const CATEGORY_LABELS = { ALL: 'All', MILESTONE: 'Milestones', WINS: 'Wins', SKILL: 'Skill', STREAKS: 'Streaks', LEVELS: 'Levels', SOCIAL: 'Social' };
const STATUS_LABEL = { LOCKED: 'Locked', IN_PROGRESS: 'In progress', COMPLETED: 'Ready to claim', CLAIMED: 'Claimed' };

export function AchievementCard({ item, busy, onClaim }) {
  const pct = Math.min(100, Math.round((item.progress / item.target) * 100));
  return (
    <li className={`ach ach--${item.status.toLowerCase()}`} data-testid={`ach-${item.key}`} data-status={item.status}>
      <AchievementBadge icon={item.icon} status={item.status} size={58} />
      <div className="ach__body">
        <div className="ach__title">{item.title}<span className={`ach__state ach__state--${item.status.toLowerCase()}`}>{STATUS_LABEL[item.status]}</span></div>
        <div className="muted ach__desc">{item.description}</div>
        <div className="ach__bar" role="progressbar" aria-label={`${item.title} progress`} aria-valuemin={0} aria-valuemax={item.target} aria-valuenow={item.progress}>
          <div className="ach__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="ach__foot">
          <span className="muted">{item.progress} / {item.target}</span>
          <span className="ach__reward"><CoinIcon size={16} /> {item.rewardCoins}{item.rewardXp > 0 && <span className="ach__xp"> +{item.rewardXp} XP</span>}</span>
        </div>
      </div>
      {item.status === 'COMPLETED' && (
        <button type="button" className="btn btn--primary btn--sm ach__claim" disabled={busy} onClick={() => onClaim(item)} aria-label={`Claim ${item.title}`}>
          {busy ? '...' : 'Claim'}
        </button>
      )}
    </li>
  );
}

export default function Achievements() {
  const dispatch = useDispatch();
  const { items, loading, error, claiming } = useSelector(selectAchievements);
  const [cat, setCat] = useState('ALL');
  const load = () => dispatch(fetchAchievements());
  useEffect(() => { load(); dispatch(fetchLevel()); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const cats = useMemo(() => ['ALL', ...Array.from(new Set(items.map((i) => i.category)))], [items]);
  const shown = items.filter((i) => cat === 'ALL' || i.category === cat);
  const done = items.filter((i) => i.status === 'CLAIMED').length;
  const claim = async (item) => {
    const r = await dispatch(claimAchievement(item.key));
    if (!r.error) {
      dispatch(fetchWallet());
      dispatch(fetchLevel());
      if (r.payload?.claimed) toast.success(`${item.title}: +${item.rewardCoins} coins`, { toastId: `ach-${item.key}` });
    }
  };
  return (
    <div>
      <PageHeader title="Achievements" icon={null} />
      <div className="card-panel"><LevelPanel /></div>
      <div className="muted" style={{ margin: '0 2px 8px' }}>{done} of {items.length} claimed</div>
      <div className="chips" role="tablist" aria-label="Achievement categories">
        {cats.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} className={`chip ${cat === c ? 'chip--on' : ''}`} onClick={() => setCat(c)}>{CATEGORY_LABELS[c] || c}</button>
        ))}
      </div>
      <StateBox loading={loading && !items.length} error={error && !items.length ? error : null} empty={!items.length} emptyText="No achievements yet" onRetry={load}>
        <ul className="ach-list">
          {shown.map((i) => <AchievementCard key={i.key} item={i} busy={!!claiming[i.key]} onClaim={claim} />)}
        </ul>
      </StateBox>
    </div>
  );
}
