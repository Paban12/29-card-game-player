import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { logout, selectCurrentUser } from '../features/auth/authSlice';
import { fetchStats, selectProfile, updateProfile } from '../features/profile/profileSlice';
import { selectSettings, updateSettings } from '../features/settings/settingsSlice';
import { PageHeader } from '../components/common/Common';
import PlayerAvatar from '../components/game/PlayerAvatar';
import AvatarPicker from '../components/AvatarPicker';
import { USER_AVATAR_KEYS, normalizeUserAvatar } from '../components/UserAvatarArt';
import { Link } from 'react-router-dom';
import { LevelPanel } from '../components/rewards/LevelPanel';
import CoinChip from '../components/rewards/CoinChip';
import { RankBadge } from '../components/home/HomeWidgets';
import { rankForLevel } from '../utils/rank';
import { fetchLevel, selectLevel } from '../features/level/levelSlice';
import { useBodyLock } from '../utils/useBodyLock';

/** Modal to change only the avatar. Saves on "Save". */
function ChangeAvatarModal({ open, current, onClose }) {
  const dispatch = useDispatch();
  const [pick, setPick] = useState(normalizeUserAvatar(current) || USER_AVATAR_KEYS[0]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setPick(normalizeUserAvatar(current) || USER_AVATAR_KEYS[0]); }, [open, current]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);
  useBodyLock(open);
  if (!open) return null;
  const save = async () => {
    setBusy(true);
    const r = await dispatch(updateProfile({ avatar: pick }));
    setBusy(false);
    if (!r.error) { toast.success('Avatar updated'); onClose(); }
  };
  return (
    <div className="overlay" onClick={() => !busy && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Change avatar" onClick={(e) => e.stopPropagation()}>
        <h3>Change avatar</h3>
        <AvatarPicker value={pick} onChange={setPick} />
        <div className="grid-2" style={{ marginTop: 14 }}>
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn--primary" disabled={busy || pick === normalizeUserAvatar(current)} onClick={save}>{busy ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}

export function ProfileSetup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const { loading } = useSelector(selectProfile);
  const [name, setName] = useState(user?.displayName || user?.username || '');
  const [avatar, setAvatar] = useState(normalizeUserAvatar(user?.avatar) || USER_AVATAR_KEYS[0]);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr('Display name must be at least 2 characters');
    setErr('');
    const r = await dispatch(updateProfile({ displayName: name.trim(), avatar }));
    if (!r.error) {
      toast.success('Profile saved');
      navigate('/', { replace: true });
    }
  };
  return (
    <div className="page page--center">
      <form className="auth-card" onSubmit={submit}>
        <h2>Set up your profile</h2>
        <div style={{ margin: '12px 0' }}>
          <AvatarPicker value={avatar} onChange={setAvatar} />
        </div>
        <div className="field">
          <label htmlFor="displayName">Display name</label>
          <input id="displayName" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} />
        </div>
        {err && <div className="error-text" role="alert">{err}</div>}
        <button className="btn btn--primary btn--block" type="submit" disabled={loading}>Save & continue</button>
        <button type="button" className="btn btn--ghost btn--block" style={{ marginTop: 8 }} onClick={() => navigate('/', { replace: true })}>Skip</button>
      </form>
    </div>
  );
}

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const { stats } = useSelector(selectProfile);
  const settings = useSelector(selectSettings);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const lvl = useSelector(selectLevel);
  useEffect(() => {
    dispatch(fetchStats());
    dispatch(fetchLevel());
  }, [dispatch]);
  return (
    <div>
      <PageHeader title="Profile" back={false} />
      <div className="card-panel row">
        <button type="button" className="avatar-edit" aria-label="Change avatar" data-testid="change-avatar" onClick={() => setAvatarOpen(true)}>
          <PlayerAvatar player={{ username: user?.username, avatar: user?.avatar, level: lvl.level }} size={60} />
          <span className="avatar-edit__badge" aria-hidden="true">{'\u270E'}</span>
        </button>
        <div>
          <b>{user?.displayName || user?.username}</b>
          <div className="muted">{user?.email}</div>
          <div className="row" style={{ marginTop: 6 }} data-testid="profile-rank">
            <RankBadge level={lvl.level} />
            {rankForLevel(lvl.level).next && <small className="muted">{rankForLevel(lvl.level).next.levelsToGo} level(s) to {rankForLevel(lvl.level).next.key}</small>}
          </div>
          <button type="button" className="btn btn--ghost btn--sm" style={{ marginTop: 6 }} onClick={() => setAvatarOpen(true)}>Change avatar</button>
        </div>
      </div>
      <div className="card-panel">
        <LevelPanel />
        <div className="row row--between" style={{ marginTop: 10 }}>
          <CoinChip />
          <span className="row" style={{ gap: 8 }}>
            <Link className="btn btn--ghost btn--sm" to="/achievements">Achievements</Link>
            <Link className="btn btn--ghost btn--sm" to="/themes">Themes</Link>
          </span>
        </div>
      </div>
      <ChangeAvatarModal open={avatarOpen} current={user?.avatar} onClose={() => setAvatarOpen(false)} />
      {stats && (
        <div className="card-panel stat-grid">
          <div><b>{stats.matches ?? stats.totalMatches ?? 0}</b><span>Matches</span></div>
          <div><b>{stats.won ?? stats.wins ?? 0}</b><span>Won</span></div>
          <div><b>{stats.lost ?? stats.losses ?? 0}</b><span>Lost</span></div>
          <div><b>{stats.winRate ?? 0}%</b><span>Win rate</span></div>
        </div>
      )}
      <div className="card-panel">
        <h3>Settings</h3>
        {[['sound', 'Sound effects'], ['animations', 'Animations'], ['showHints', 'Show legal-move hints']].map(([k, label]) => (
          <label key={k} className="row row--between" style={{ padding: '6px 0' }}>
            {label}
            <input type="checkbox" checked={!!settings[k]} onChange={(e) => dispatch(updateSettings({ [k]: e.target.checked }))} />
          </label>
        ))}
      </div>
      <button type="button" className="btn btn--ghost btn--block" onClick={() => navigate('/profile-setup')}>Edit profile</button>
      <button
        type="button"
        className="btn btn--danger btn--block"
        style={{ marginTop: 10 }}
        onClick={async () => {
          await dispatch(logout());
          navigate('/login', { replace: true });
        }}
      >
        Log out
      </button>
    </div>
  );
}
