import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClockRotateLeft, faTrophy, faUserGroup, faBell, faUserPlus, faCrown } from '@fortawesome/free-solid-svg-icons';
import { PageHeader, StateBox } from '../components/common/Common';
import PlayerAvatar from '../components/game/PlayerAvatar';
import { addFriend, fetchFriends, fetchHistory, fetchLeaderboard, selectProfile } from '../features/profile/profileSlice';
import { claimNotificationReward, fetchNotifications, markNotificationRead } from '../features/notification/notificationSlice';
import { fetchWallet } from '../features/wallet/walletSlice';
import { selectCurrentUser } from '../features/auth/authSlice';
import { toast } from 'react-toastify';

export function History() {
  const dispatch = useDispatch();
  const { history, loading, error } = useSelector(selectProfile);
  const load = () => dispatch(fetchHistory({ limit: 30 }));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div>
      <PageHeader title="Match history" icon={faClockRotateLeft} />
      <StateBox loading={loading && !history.length} error={error && !history.length ? error : null} empty={!history.length} emptyText="No matches played yet" onRetry={load}>
        <ul className="list card-panel" data-testid="history-list">
          {history.map((h, i) => {
            const won = h.won ?? (h.result === 'WON' || h.isWinner === true);
            return (
              <li key={h.id || h.gameId || i} className="list__item">
                <div className="list__main">
                  <b>{h.roomName || h.name || `Game ${String(h.gameId || h.id || '').slice(0, 6)}`}</b>
                  <div className="muted">{h.finishedAt || h.createdAt ? new Date(h.finishedAt || h.createdAt).toLocaleString() : ''}</div>
                </div>
                <span className={`pill ${won ? 'pill--gold' : ''}`}>{won ? 'Won' : 'Lost'}</span>
              </li>
            );
          })}
        </ul>
      </StateBox>
    </div>
  );
}

export function Leaderboard() {
  const dispatch = useDispatch();
  const me = useSelector(selectCurrentUser);
  const { leaderboard, loading, error } = useSelector(selectProfile);
  const load = () => dispatch(fetchLeaderboard({ limit: 50 }));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div>
      <PageHeader title="Leaderboard" icon={faTrophy} back={false} />
      <StateBox loading={loading && !leaderboard.length} error={error && !leaderboard.length ? error : null} empty={!leaderboard.length} emptyText="No rankings yet" onRetry={load}>
        {leaderboard.length >= 3 && (
          <div className="podium" data-testid="podium" aria-label="Top three players">
            {[1, 0, 2].map((idx) => {
              const p = leaderboard[idx];
              const place = idx + 1;
              return (
                <div key={place} className={`podium__col podium__col--${place}`}>
                  {place === 1 && <FontAwesomeIcon icon={faCrown} className="podium__crown" />}
                  <PlayerAvatar player={p} size={place === 1 ? 56 : 44} />
                  <span className="podium__name">{p.displayName || p.username}</span>
                  <span className="muted">{p.wins ?? p.won ?? 0} wins</span>
                  <div className="podium__block" style={{ animationDelay: `ms` }}>{place}</div>
                </div>
              );
            })}
          </div>
        )}
        <ol className="list card-panel" data-testid="leaderboard-list">
          {leaderboard.map((p, i) => (
            <li key={p.id || p.userId || i} className="list__item" style={p.id === me?.id ? { background: 'rgba(229,185,74,.12)' } : undefined}>
              <b style={{ width: 26 }}>{p.rank || i + 1}</b>
              <PlayerAvatar player={p} size={34} />
              <div className="list__main">{p.displayName || p.username}</div>
              <span className="pill pill--gold">{p.wins ?? p.won ?? 0} wins</span>
            </li>
          ))}
        </ol>
      </StateBox>
    </div>
  );
}

export function Friends() {
  const dispatch = useDispatch();
  const { friends, loading, error } = useSelector(selectProfile);
  const [userId, setUserId] = useState('');
  const load = () => dispatch(fetchFriends());
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const add = async (e) => {
    e.preventDefault();
    if (!userId.trim()) return;
    const r = await dispatch(addFriend(userId.trim()));
    if (!r.error) {
      toast.success('Friend request sent');
      setUserId('');
      load();
    }
  };
  return (
    <div>
      <PageHeader title="Friends" icon={faUserGroup} />
      <form className="card-panel row" onSubmit={add}>
        <input aria-label="Player ID" placeholder="Player ID" value={userId} onChange={(e) => setUserId(e.target.value)} style={{ flex: 1, background: '#0a1913', color: '#eaf3ee', border: '1px solid rgba(255,255,255,.12)', borderRadius: 10, padding: 10 }} />
        <button className="btn btn--primary" type="submit"><FontAwesomeIcon icon={faUserPlus} /> Add</button>
      </form>
      <StateBox loading={loading && !friends.length} error={error && !friends.length ? error : null} empty={!friends.length} emptyText="No friends yet" onRetry={load}>
        <ul className="list card-panel">
          {friends.map((f, i) => (
            <li key={f.id || i} className="list__item">
              <PlayerAvatar player={f} size={38} />
              <div className="list__main">{f.displayName || f.username}</div>
              <span className="pill">{f.online ? 'Online' : 'Offline'}</span>
            </li>
          ))}
        </ul>
      </StateBox>
    </div>
  );
}

export function Notifications() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.notification);
  const load = () => dispatch(fetchNotifications());
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div>
      <PageHeader title="Notifications" icon={faBell} back={false} />
      <StateBox loading={loading && !items.length} error={error && !items.length ? error : null} empty={!items.length} emptyText="You're all caught up" onRetry={load}>
        <ul className="list card-panel" data-testid="notification-list">
          {items.map((n) => (
            <li key={n.id} className={`list__item ${n.read ? '' : 'list__item--unread'}`}>
              <div className="list__main">
                <b>{n.title || 'Notification'}</b>
                <div className="muted">{n.message || n.body}</div>
              </div>
              {n.data?.coins > 0 && !n.data?.claimedAt && (
                <button type="button" className="btn btn--sm" onClick={async () => { const r = await dispatch(claimNotificationReward(n.id)); if (claimNotificationReward.fulfilled.match(r)) dispatch(fetchWallet()); }}>Claim {n.data.coins} coins</button>
              )}
              {n.data?.coins > 0 && n.data?.claimedAt && <span className="muted">Claimed</span>}
              {!n.read && <button type="button" className="btn btn--sm btn--ghost" onClick={() => dispatch(markNotificationRead(n.id))}>Mark read</button>}
            </li>
          ))}
        </ul>
      </StateBox>
    </div>
  );
}
