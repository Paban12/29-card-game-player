import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGift, faClockRotateLeft, faCrown, faLightbulb, faTrophy, faCircleXmark, faKhanda } from '@fortawesome/free-solid-svg-icons';
import { CoinIcon, LevelShield } from '../art/Art';
import { useSelector } from 'react-redux';
import { selectLevel } from '../../features/level/levelSlice';
import { useAnimationsEnabled } from '../../utils/useAnimations';
import { RANK_TIERS, TIPS, formatCountdown, greetingFor, rankForLevel } from '../../utils/rank';
import Suit from '../art/Suits';
import HeroCardFan from '../art/HeroCardFan';
import { claimMission } from '../../features/missions/missionsSlice';

/** Re-renders every `ms` while mounted; returns Date.now(). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** Rank crest (Bronze / Silver / Gold / Diamond) drawn as inline SVG. */
export function RankBadge({ level = 1, size = 30, withName = true }) {
  const r = rankForLevel(level);
  const id = `rk${r.key}${size}`;
  return (
    <span className={`rank rank--${r.key.toLowerCase()}`} title={`${r.key} rank`} data-testid="rank-badge" data-rank={r.key}>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".45" stopColor={r.color} /><stop offset="1" stopColor={r.color} stopOpacity=".55" /></linearGradient>
        </defs>
        {r.key === 'Diamond'
          ? <path d="M16 2 28 12 16 30 4 12Z" fill={`url(#${id})`} stroke="#fff" strokeOpacity=".6" />
          : <path d="M16 2 28 7v9c0 7-5 11-12 14C9 27 4 23 4 16V7Z" fill={`url(#${id})`} stroke="#fff" strokeOpacity=".5" />}
        <path d="M16 9l2 4.2 4.6.6-3.3 3.2.8 4.6L16 19.4l-4.1 2.2.8-4.6-3.3-3.2 4.6-.6Z" fill="#0b1a14" opacity=".55" />
      </svg>
      {withName && <b style={{ color: r.color }}>{r.key}</b>}
    </span>
  );
}

/** Avatar with level shield, greeting, name, rank / level chips and online count. */
export function HeroGreeting({ name, avatar, shield, online, level = 1, hour = new Date().getHours() }) {
  return (
    <div className="nx-hero__who">
      <div className="nx-hero__avatar">{avatar}<span className="nx-hero__shield">{shield}</span></div>
      <div className="nx-hero__text">
        <small data-testid="greeting">{greetingFor(hour)},</small>
        <div className="nx-hero__name">{name}</div>
        <div className="nx-hero__chips">
          <RankBadge level={level} size={22} />
          <span className="nx-chip">Level {level}</span>
        </div>
        <span className="online" data-testid="online-count"><i className="online__dot" aria-hidden="true" />{online} online</span>
      </div>
    </div>
  );
}

/** Level shield with gradient XP bar. */
export function HomeLevelCard() {
  const info = useSelector(selectLevel);
  const pct = Math.round((info.progress ?? 0) * 100);
  return (
    <div className="nx-panel nx-levelcard" data-testid="level-panel">
      <LevelShield level={info.level} size={46} />
      <div className="nx-levelcard__main" data-testid="xp-bar">
        <div className="nx-levelcard__meta"><b>Level {info.level}</b><span>{info.xpIntoLevel ?? 0} / {info.xpForNext ?? 100} XP</span></div>
        <div className="nx-bar" role="progressbar" aria-label="Experience progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></div>
      </div>
    </div>
  );
}
/** Large glowing call to action. */
export function PlayNowButton({ onClick }) {
  return (
    <button type="button" className="playnow" onClick={onClick} data-testid="play-now">
      <span className="playnow__glow" aria-hidden="true" />
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z" fill="currentColor" /></svg>
      <span>Play Now</span>
    </button>
  );
}

export function ContinueGameCard({ game }) {
  if (!game) return null;
  const sc = game.matchScore || {};
  return (
    <Link to={`/game/${game.id}`} className="continue" data-testid="continue-game">
      <span className="continue__pulse" aria-hidden="true" />
      <span className="list__main"><b>Continue your game</b><small className="muted" style={{ display: 'block' }}>Score {sc.A ?? 0} - {sc.B ?? 0} - you are still at the table</small></span>
      <span className="btn btn--primary btn--sm">Resume</span>
    </Link>
  );
}

/** Daily reward card: claim or a live countdown to the next claim. */
export function DailyRewardCard({ daily, onOpen }) {
  const now = useNow(1000);
  if (!daily) return null;
  const left = daily.nextClaimAt ? new Date(daily.nextClaimAt).getTime() - now : 0;
  return (
    <div className={`nx-panel nx-daily ${daily.canClaim ? 'nx-daily--ready' : ''}`} data-testid="daily-card">
      <div className="nx-daily__row">
        <FontAwesomeIcon icon={faGift} className="nx-daily__gift" />
        <div className="nx-daily__text">
          <b>{daily.canClaim ? `Daily reward: ${daily.todayReward} coins` : 'Daily reward claimed'}</b>
          <small data-testid="daily-countdown">{daily.canClaim ? `Day ${daily.streakDay} of 7` : `Next in ${formatCountdown(left)}`}</small>
        </div>
        {daily.canClaim ? <button type="button" className="nx-gold nx-gold--sm" onClick={onOpen}>Claim</button> : <CoinIcon size={34} />}
      </div>
      <ol className="nx-daily__days" aria-label="7 day reward streak">
        {(daily.week || []).map((d) => (
          <li key={d.day} className={`nx-daily__day nx-daily__day--${d.state}`} aria-label={`Day ${d.day}, ${d.reward ?? d.amount ?? ''} coins, ${d.state}`}>
            <span className="nx-daily__dnum">Day {d.day}</span>
            <CoinIcon size={18} />
            <b className="nx-daily__amt">{d.reward ?? d.amount ?? ''}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}
const ICONS = { cards: 'M5 4h9l3 3v13H5Z', jack: 'M12 3l2.4 5 5.6.8-4 3.9.9 5.6L12 15.6 7.1 18.3 8 12.7 4 8.8 9.6 8Z', bid: 'M4 18h4V9H4Zm6 0h4V5h-4Zm6 0h4v-6h-4Z', trophy: 'M7 4h10v4a5 5 0 0 1-10 0Zm3 11h4v3h3v2H7v-2h3Z', round: 'M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5V4Z', target: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z' };

/** Three daily missions with progress bars and claim buttons. */
export function MissionsCard({ missions, claimingId }) {
  const dispatch = useDispatch();
  const now = useNow(30000);
  if (!missions) return null;
  const left = missions.resetsAt ? new Date(missions.resetsAt).getTime() - now : 0;
  return (
    <section className="nx-panel nx-missions" aria-label="Daily missions" data-testid="missions-card">
      <div className="nx-panel__head"><h3>Daily missions</h3><small>Resets in {formatCountdown(left).slice(0, 5)}</small></div>
      {(missions.missions || []).map((m) => {
        const pct = Math.round((m.progress / m.target) * 100);
        return (
          <div key={m.id} className={`nx-mission nx-mission--${m.status.toLowerCase()}`} data-testid={`mission-${m.key}`}>
            <svg className="nx-mission__icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[m.icon] || ICONS.target} fill="currentColor" /></svg>
            <div className="nx-mission__main">
              <div className="nx-mission__top"><b>{m.title}</b><span className="nx-mission__reward"><CoinIcon size={14} /> {m.rewardCoins}</span></div>
              <div className="nx-mission__bar" role="progressbar" aria-valuemin={0} aria-valuemax={m.target} aria-valuenow={m.progress} aria-label={m.title}><i style={{ width: `${pct}%` }} /></div>
              <small>{m.progress}/{m.target} - {m.description}</small>
            </div>
            {m.status === 'COMPLETED' && <button type="button" className="nx-gold nx-gold--sm" disabled={claimingId === m.id} onClick={() => dispatch(claimMission(m.id))}>Claim</button>}
            {m.status === 'CLAIMED' && <span className="nx-mission__done" aria-label="Claimed">&#10003;</span>}
          </div>
        );
      })}
    </section>
  );
}
/** Win-rate donut with match counts. */
export function StatsRing({ matches = 0, won = 0, lost = 0, rate = 0, size = 96 }) {
  const r = 42; const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, rate));
  return (
    <div className="nx-panel nx-stats" data-testid="stats">
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Win rate ${pct} percent`}>
        <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3df58a" /><stop offset="1" stopColor="#f7d77a" /></linearGradient></defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="url(#ringGrad)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 50 50)" className="statsring__arc" />
        <text x="50" y="52" textAnchor="middle" className="statsring__pct">{pct}%</text>
        <text x="50" y="68" textAnchor="middle" className="statsring__lbl">Win rate</text>
      </svg>
      <div className="nx-stats__item"><FontAwesomeIcon icon={faKhanda} /><b>{matches}</b><span>Matches</span></div>
      <div className="nx-stats__item"><FontAwesomeIcon icon={faTrophy} /><b>{won}</b><span>Won</span></div>
      <div className="nx-stats__item"><FontAwesomeIcon icon={faCircleXmark} /><b>{lost}</b><span>Lost</span></div>
      <Suit kind="spade" size={70} className="nx-stats__wm" />
    </div>
  );
}
/** Last matches as W / L chips. */
/** Result of a history row: 'W', 'L' or '-' (unfinished). Reads every shape the API has used. */
export function matchResult(h) {
  const won = h.won ?? h.result?.won ?? (h.result === 'WIN' ? true : h.result === 'LOSS' ? false : undefined);
  return won === true ? 'W' : won === false ? 'L' : '-';
}
const shortDate = (d) => {
  if (!d) return '';
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? '' : t.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

export function RecentMatches({ rows = [] }) {
  const list = rows.slice(0, 3);
  return (
    <div className="nx-panel nx-recent" data-testid="recent-matches">
      <div className="nx-panel__head"><h3><FontAwesomeIcon icon={faClockRotateLeft} /> Recent matches</h3><Link to="/history">All</Link></div>
      {list.length === 0 ? (
        <div className="nx-recent__empty">
          <small className="nx-empty">No matches yet</small>
          <Link to="/rooms" className="nx-recent__play">Play your first match</Link>
        </div>
      ) : (
        <>
          <ul className="nx-recent__list">
            {list.map((h) => {
              const res = matchResult(h);
              const label = res === 'W' ? 'Won' : res === 'L' ? 'Lost' : 'Unfinished';
              const score = h.matchScore || h.result?.matchScore;
              const mine = h.myTeam || h.team;
              return (
                <li key={h.id}>
                  <Link to={`/result/${h.id}`} className={`nx-recent__row nx-recent__row--${res}`} aria-label={label}>
                    <span className={`nx-recent__chip nx-recent__chip--${res}`}>{res === '-' ? '\u2013' : res}</span>
                    <span className="nx-recent__meta"><b>{label}</b><small>{shortDate(h.endedAt || h.createdAt)}</small></span>
                    {score && <span className="nx-recent__score">{score[mine || 'A'] ?? score.A} : {score[mine === 'B' ? 'A' : 'B'] ?? score.B}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

/** Top-3 teaser with gold / silver / bronze medals. */
export function LeaderboardTeaser({ rows = [] }) {
  return (
    <Link to="/leaderboard" className="nx-panel nx-lead" data-testid="leader-teaser">
      <div className="nx-panel__head"><h3><FontAwesomeIcon icon={faCrown} /> Top players</h3><span>See all</span></div>
      {rows.length === 0 && <small className="nx-empty">No rankings yet</small>}
      {rows.slice(0, 3).map((p, i) => {
        const n = p.displayName || p.username || 'Player';
        return (
          <div key={p.id || p.userId || i} className={`nx-lead__row nx-lead__row--${i + 1}`}>
            <span className={`nx-lead__rank nx-lead__rank--${i + 1}`}>{i + 1}</span>
            <span className="nx-lead__ava" aria-hidden="true">{n.slice(0, 1).toUpperCase()}</span>
            <span className="nx-lead__name">{n}</span>
            <b className="nx-lead__wins">{p.wins ?? 0}<small> W</small></b>
          </div>
        );
      })}
    </Link>
  );
}
/** Rotating rule tips. Auto-advances only when animations are enabled; dots always work. */
export function TipsCarousel({ tips = TIPS, interval = 6000 }) {
  const animate = useAnimationsEnabled();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!animate) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % tips.length), interval);
    return () => clearInterval(id);
  }, [animate, tips.length, interval]);
  return (
    <div className="nx-tip nx-tip--line" data-testid="tips" aria-roledescription="carousel">
      <FontAwesomeIcon icon={faLightbulb} className="nx-tip__bulb" />
      <button type="button" className="nx-tip__line" title={tips[i]} onClick={() => setI((n) => (n + 1) % tips.length)} aria-label={`Did you know: ${tips[i]}. Next tip`}>
        <b className="nx-tip__label">Did you know?</b>
        <span key={i} className="nx-tip__text" aria-live="polite" data-testid="tip-text">{tips[i]}</span>
      </button>
      <div className="nx-tip__dots sr-only">
        {tips.map((_, n) => <button key={n} type="button" className={n === i ? 'on' : ''} aria-label={`Tip ${n + 1}`} onClick={() => setI(n)} />)}
      </div>
      <span className="nx-tip__art" aria-hidden="true"><HeroCardFan width={58} className="nx-tip__fan" /></span>
    </div>
  );
}
export { RANK_TIERS };


