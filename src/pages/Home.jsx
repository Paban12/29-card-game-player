import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBolt,
  faLock,
  faKey,
  faUserGroup,
  faTrophy,
  faClockRotateLeft,
  faBell,
  faCoins,
  faMedal,
  faPalette,
  faBagShopping,
  faExpand,
} from '@fortawesome/free-solid-svg-icons';
import { selectCurrentUser } from '../features/auth/authSlice';
import { fetchOnlineCount, fetchStats, selectOnlineCount, selectStats } from '../features/profile/profileSlice';
import { createRoom, joinRoomByCode, quickPlay, selectRoomState } from '../features/room/roomSlice';
import { selectUnreadCount } from '../features/notification/notificationSlice';
import PlayerAvatar from '../components/game/PlayerAvatar';
import { fetchDaily, openDailyModal, selectDailyStatus } from '../features/rewards/rewardsSlice';
import { fetchAchievements, selectClaimableCount } from '../features/achievements/achievementsSlice';
import { fetchLevel, selectLevel } from '../features/level/levelSlice';
import { fetchHistory, fetchLeaderboard } from '../features/profile/profileSlice';
import { fetchMissions } from '../features/missions/missionsSlice';
import { LevelShield } from '../components/art/Art';
import gameApi from '../api/gameApi';
import LuckySpin from '../components/home/LuckySpin';
import HeroCardFan from '../components/art/HeroCardFan';
import RewardLaunchers from '../components/home/RewardLaunchers';
import SectionBoundary from '../components/common/SectionBoundary';
import { releaseStaleBodyLock } from '../utils/useBodyLock';
import { HeroGreeting, PlayNowButton, ContinueGameCard, HomeLevelCard, DailyRewardCard, MissionsCard, StatsRing, RecentMatches, LeaderboardTeaser, TipsCarousel } from '../components/home/HomeWidgets';

/** One Home section: if it throws, only this section disappears and the rest of the page still renders. */
const Safe = ({ name, children }) => <SectionBoundary name={name} quiet>{children}</SectionBoundary>;

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const stats = useSelector(selectStats);
  const online = useSelector(selectOnlineCount);
  const unread = useSelector(selectUnreadCount);
  const { loading, error } = useSelector(selectRoomState);
  const daily = useSelector(selectDailyStatus);
  const claimable = useSelector(selectClaimableCount);
  const lvl = useSelector(selectLevel);
  const [code, setCode] = useState('');
  const location = useLocation();
  const [showPrivate, setShowPrivate] = useState(!!location.state?.openPrivate);
  const [roomName, setRoomName] = useState('My Room');
  const [robots, setRobots] = useState(true);
  const profile = useSelector((s) => s.profile);
  const missions = useSelector((s) => s.missions);
  const [active, setActive] = useState(null);

  useEffect(() => { if (location.state?.openPrivate) setShowPrivate(true); }, [location.state]);
  // a scroll lock left behind by a modal or a game must never freeze Home
  useEffect(() => { releaseStaleBodyLock(); }, []);

  useEffect(() => {
    dispatch(fetchStats());
    dispatch(fetchOnlineCount());
    dispatch(fetchDaily());
    dispatch(fetchAchievements());
    dispatch(fetchLevel());
    dispatch(fetchHistory({ limit: 6 }));
    dispatch(fetchLeaderboard({ limit: 3 }));
    dispatch(fetchMissions());
    let alive = true;
    gameApi.list({ limit: 5 }).then((r) => { if (alive) setActive((r?.data || []).find((g) => g.status === 'PLAYING') || null); }).catch(() => {});
    return () => { alive = false; };
  }, [dispatch]);

  const go = async (action) => {
    try {
      const room = await dispatch(action).unwrap();
      if (room?.id) navigate(`/room/${room.id}`);
    } catch {
      /* error from room state */
    }
  };
  const matches = stats?.matches ?? stats?.totalMatches ?? user?.matches ?? 0;
  const won = stats?.won ?? stats?.wins ?? 0;
  const lost = stats?.lost ?? stats?.losses ?? Math.max(0, matches - won);
  const rate = stats?.winRate ?? (matches ? Math.round((won / matches) * 100) : 0);

  const name = user?.displayName || user?.username || 'Player';
  const tile = (to, icon, label, badge) => (
    <Link key={label} className="nx-mini" to={to}>
      <FontAwesomeIcon icon={icon} />
      <small>{label}</small>
      {badge > 0 && <span className="nx-count nx-mini__badge">{badge}</span>}
    </Link>
  );

  return (
    <div className="nx-home">
      <section className="nx-panel nx-hero" aria-label="Welcome">
        <HeroGreeting
          name={name}
          avatar={<PlayerAvatar player={{ username: name, avatar: user?.avatar }} size={64} />}
          shield={<LevelShield level={lvl.level} size={26} />}
          online={online}
          level={lvl.level}
        />
        <div className="nx-hero__play">
          <Safe name="fan"><HeroCardFan /></Safe>
          <PlayNowButton onClick={() => navigate('/rooms')} />
        </div>
      </section>

      <Safe name="continue"><ContinueGameCard game={active} /></Safe>

      <Safe name="level"><HomeLevelCard /></Safe>

      <Safe name="rewards"><RewardLaunchers daily={daily} /></Safe>

      <Safe name="missions"><MissionsCard missions={missions.daily} claimingId={missions.claimingId} /></Safe>

      <Safe name="stats"><StatsRing matches={matches} won={won} lost={lost} rate={rate} /></Safe>

      <div className="nx-two">
        <Safe name="recent"><RecentMatches rows={profile.history} /></Safe>
        <Safe name="leaders"><LeaderboardTeaser rows={profile.leaderboard} /></Safe>
      </div>

      <Safe name="tips"><TipsCarousel /></Safe>

      <div className="nx-actions">
        <button type="button" className="nx-action nx-action--green" disabled={loading} onClick={() => go(quickPlay())}>
          <FontAwesomeIcon icon={faBolt} /><span>Quick Play</span>
        </button>
        <button type="button" className="nx-action nx-action--purple" onClick={() => setShowPrivate((v) => !v)}>
          <FontAwesomeIcon icon={faLock} /><span>Create Private Room</span>
        </button>
        <Link to="/friends" className="nx-action nx-action--blue"><FontAwesomeIcon icon={faUserGroup} /><span>Friends</span></Link>
        <Link to="/leaderboard" className="nx-action nx-action--gold"><FontAwesomeIcon icon={faTrophy} /><span>Leaders</span></Link>
      </div>

      {showPrivate && (
        <form
          className="nx-panel nx-private"
          onSubmit={(e) => {
            e.preventDefault();
            go(createRoom({ name: roomName.trim() || 'My Room', isPrivate: true, robotsAllowed: robots, mode: 'NORMAL' }));
          }}
        >
          <div className="field">
            <label htmlFor="rname">Room name</label>
            <input id="rname" value={roomName} onChange={(e) => setRoomName(e.target.value)} maxLength={30} />
          </div>
          <label className="row" style={{ marginBottom: 10 }}>
            <input type="checkbox" checked={robots} onChange={(e) => setRobots(e.target.checked)} /> Fill empty seats with robots
          </label>
          <button className="nx-gold nx-gold--block" type="submit" disabled={loading}>Create room</button>
        </form>
      )}

      <form
        className="nx-join"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) go(joinRoomByCode(code.trim().toUpperCase()));
        }}
      >
        <FontAwesomeIcon icon={faKey} className="nx-join__key" />
        <span className="nx-join__field">
          <input aria-label="Room code" placeholder="Room code" value={code} onChange={(e) => setCode(e.target.value)} maxLength={10} />
          <FontAwesomeIcon icon={faExpand} className="nx-join__scan" aria-hidden="true" />
        </span>
        <button className="nx-gold" type="submit" disabled={loading || !code.trim()}>Join</button>
      </form>
      {error && <div className="error-text" role="alert">{error}</div>}

      <div className="nx-minis">
        {tile('/history', faClockRotateLeft, 'History')}
        {tile('/notifications', faBell, 'Alerts', unread)}
        {tile('/achievements', faMedal, 'Awards', claimable)}
        {tile('/wallet', faCoins, 'Wallet')}
        {tile('/themes', faPalette, 'Themes')}
        {tile('/store', faBagShopping, 'Store')}
      </div>
    </div>
  );
}

