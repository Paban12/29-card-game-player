import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse, faGamepad, faUserGroup, faTrophy, faDoorOpen, faClockRotateLeft, faBell, faMedal, faCoins,
  faPalette, faBagShopping, faBookOpen, faHeadset, faGear, faRightFromBracket, faChevronRight, faXmark, faLock,
} from '@fortawesome/free-solid-svg-icons';
import { logout, selectCurrentUser } from '../../features/auth/authSlice';
import { selectLevel } from '../../features/level/levelSlice';
import { selectUnreadCount } from '../../features/notification/notificationSlice';
import { quickPlay } from '../../features/room/roomSlice';
import { LevelShield } from '../art/Art';
import PlayerAvatar from '../game/PlayerAvatar';
import { RankBadge } from '../home/HomeWidgets';
import Suit from '../art/Suits';

const MAIN = [
  { key: 'home', to: '/', label: 'Home', icon: faHouse, end: true },
  { key: 'quick', action: 'quick', label: 'Quick Play', icon: faGamepad },
  { key: 'private', action: 'private', label: 'Create Private Room', icon: faLock },
  { key: 'friends', to: '/friends', label: 'Friends', icon: faUserGroup },
  { key: 'leaders', to: '/leaderboard', label: 'Leaders', icon: faTrophy },
  { key: 'rooms', to: '/rooms', label: 'Rooms', icon: faDoorOpen },
  { key: 'history', to: '/history', label: 'History', icon: faClockRotateLeft },
  { key: 'alerts', to: '/notifications', label: 'Alerts', icon: faBell, badge: true },
  { key: 'awards', to: '/achievements', label: 'Awards', icon: faMedal },
  { key: 'wallet', to: '/wallet', label: 'Wallet', icon: faCoins },
  { key: 'themes', to: '/themes', label: 'Themes', icon: faPalette },
  { key: 'store', to: '/store', label: 'Store', icon: faBagShopping },
];
const MORE = [
  { key: 'rules', to: '/rules', label: 'Game Rules', icon: faBookOpen },
  { key: 'help', to: '/help', label: 'Help & Support', icon: faHeadset },
  { key: 'settings', to: '/settings', label: 'Settings', icon: faGear },
];

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Left slide-in menu: focus is trapped while open; Escape, the close button and the overlay close it. */
export default function SideDrawer({ open, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectCurrentUser);
  const lvl = useSelector(selectLevel);
  const unread = useSelector(selectUnreadCount);
  const panel = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const els = [...panel.current.querySelectorAll(FOCUSABLE)];
      if (!els.length) return;
      const first = els[0]; const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!panel.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); if (opener && opener.focus) opener.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;
  const name = user?.displayName || user?.username || 'Player';
  const pct = Math.round((lvl.progress ?? 0) * 100);

  const act = async (kind) => {
    onClose();
    if (kind === 'private') { navigate('/', { state: { openPrivate: Date.now() } }); return; }
    try {
      const room = await dispatch(quickPlay()).unwrap();
      if (room?.id) navigate(`/room/${room.id}`);
    } catch { /* surfaced by room state */ }
  };
  const onLogout = async () => {
    onClose();
    await dispatch(logout());
    navigate('/login', { replace: true });
  };

  const row = (it) => {
    const active = it.to && (it.end ? location.pathname === it.to : location.pathname.startsWith(it.to));
    const inner = (
      <>
        <FontAwesomeIcon icon={it.icon} className="nx-drawer__ico" fixedWidth />
        <span className="nx-drawer__label">{it.label}</span>
        {it.badge && unread > 0 && <span className="nx-count">{unread}</span>}
        <FontAwesomeIcon icon={faChevronRight} className="nx-drawer__chev" />
      </>
    );
    return it.to ? (
      <Link key={it.key} to={it.to} className={`nx-drawer__item ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={onClose}>{inner}</Link>
    ) : (
      <button key={it.key} type="button" className="nx-drawer__item" onClick={() => act(it.action)}>{inner}</button>
    );
  };

  return (
    <div className="nx-drawer-wrap" data-testid="drawer">
      <div className="nx-overlay" data-testid="drawer-overlay" onClick={onClose} />
      <aside ref={panel} className="nx-drawer" role="dialog" aria-modal="true" aria-label="Menu">
        <Suit kind="spade" size={90} className="nx-drawer__wm" />
        <button type="button" ref={closeRef} className="nx-drawer__close" aria-label="Close menu" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></button>
        <img className="nx-drawer__logo" src="/assets/logo-29-small.png" alt="29 Card Game" width="150" />
        <Link to="/profile" className="nx-drawer__profile" onClick={onClose}>
          <span className="nx-drawer__avatar">
            <PlayerAvatar player={{ username: name, avatar: user?.avatar }} size={54} />
            <span className="nx-drawer__shield"><LevelShield level={lvl.level} size={22} /></span>
          </span>
          <span className="nx-drawer__who">
            <b>{name}</b>
            <span className="nx-drawer__chips"><RankBadge level={lvl.level} size={22} /><span className="nx-chip">Level {lvl.level}</span></span>
          </span>
          <FontAwesomeIcon icon={faChevronRight} className="nx-drawer__go" />
        </Link>
        <div className="nx-levelcard nx-levelcard--sm">
          <LevelShield level={lvl.level} size={44} />
          <div className="nx-levelcard__main">
            <div className="nx-levelcard__meta"><b>Level {lvl.level}</b><span>{lvl.xpIntoLevel ?? 0} / {lvl.xpForNext ?? 100} XP</span></div>
            <div className="nx-bar"><i style={{ width: `${pct}%` }} /></div>
          </div>
        </div>
        <nav className="nx-drawer__nav" aria-label="Menu">
          {MAIN.map(row)}
          <hr className="nx-drawer__hr" />
          {MORE.map(row)}
          <hr className="nx-drawer__hr" />
          <button type="button" className="nx-drawer__item nx-drawer__item--danger" onClick={onLogout}>
            <FontAwesomeIcon icon={faRightFromBracket} className="nx-drawer__ico" fixedWidth />
            <span className="nx-drawer__label">Logout</span>
          </button>
        </nav>
      </aside>
    </div>
  );
}
