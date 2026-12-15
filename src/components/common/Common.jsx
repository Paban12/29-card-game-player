import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBodyLock, releaseStaleBodyLock } from '../../utils/useBodyLock';
import SectionBoundary from './SectionBoundary';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse,
  faDoorOpen,
  faTrophy,
  faBell,
  faUser,
  faChevronLeft,
  faInbox,
  faRotateRight,
  faTriangleExclamation,
  faWifi,
  faBagShopping,
  faBars,
  faShieldHalved,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import { selectUnreadCount } from '../../features/notification/notificationSlice';
import { selectClaimableCount } from '../../features/achievements/achievementsSlice';
import { AnimatedBackground, PageTransition } from '../fx/Fx';
import { selectLevel } from '../../features/level/levelSlice';
import SideDrawer from './SideDrawer';
import CoinChip from '../rewards/CoinChip';
import DailyRewardModal from '../rewards/DailyRewardModal';
import LevelUpModal from '../rewards/LevelUpModal';

/** Placeholder rows shown while a list loads. */
export function SkeletonList({ rows = 4 }) {
  return (
    <div className="skeleton-list" role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton skeleton--row" aria-hidden="true" />
      ))}
    </div>
  );
}

/** Round refresh control for pages without native pull-to-refresh. */
export function RefreshButton({ onClick, busy = false, label = 'Refresh' }) {
  return (
    <button type="button" className={`icon-btn ${busy ? 'icon-btn--spin' : ''}`} aria-label={label} disabled={busy} onClick={onClick}>
      <FontAwesomeIcon icon={faRotateRight} />
    </button>
  );
}

/** Accessible confirmation dialog: focus moves in, Escape cancels, focus returns to the opener. */
export function ConfirmModal({ open, title, children, confirmLabel = 'Confirm', cancelLabel = 'Stay', danger = false, busy = false, error = null, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  useBodyLock(open);
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel?.();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener && opener.focus) opener.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="overlay" onClick={() => !busy && onCancel?.()}>
      <div className="modal modal--confirm" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="confirm-title">{title}</h3>
        <div className="modal__body">{children}</div>
        {error && <div className="error-text" role="alert">{error}</div>}
        <div className="grid-2" style={{ marginTop: 14 }}>
          <button type="button" ref={cancelRef} className="btn btn--ghost" disabled={busy} onClick={onCancel}>{cancelLabel}</button>
          <button type="button" className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} disabled={busy} aria-busy={busy} onClick={onConfirm}>
            {busy ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Shows a banner while the browser reports no network (and briefly when it returns). */
export function OfflineBanner() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  const [back, setBack] = useState(false);
  useEffect(() => {
    const off = () => { setOnline(false); setBack(false); };
    const on = () => {
      setOnline(true);
      setBack(true);
      setTimeout(() => setBack(false), 2500);
    };
    window.addEventListener('offline', off);
    window.addEventListener('online', on);
    return () => {
      window.removeEventListener('offline', off);
      window.removeEventListener('online', on);
    };
  }, []);
  if (online && !back) return null;
  return (
    <div className={`offline-banner ${online ? 'offline-banner--ok' : ''}`} role="status" data-testid="offline-banner">
      <FontAwesomeIcon icon={faWifi} /> {online ? 'Back online' : 'You are offline. Changes will resume when the connection returns.'}
    </div>
  );
}

export function Spinner() {
  return <div className="spinner" role="progressbar" aria-label="Loading" />;
}

/** Loading / error / empty wrapper. Renders children when there is data. */
export function StateBox({ loading, error, empty, emptyText = 'Nothing here yet', onRetry, children }) {
  if (loading) return <SkeletonList />;
  if (error)
    return (
      <div className="state-box" role="alert">
        <FontAwesomeIcon icon={faTriangleExclamation} />
        <div>{error}</div>
        {onRetry && (
          <button type="button" className="btn btn--sm btn--ghost" style={{ marginTop: 8 }} onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    );
  if (empty)
    return (
      <div className="state-box">
        <FontAwesomeIcon icon={faInbox} />
        <div>{emptyText}</div>
      </div>
    );
  return children;
}

export function PageHeader({ title, icon, back = true }) {
  const navigate = useNavigate();
  return (
    <h2 className="page__title">
      {back && (
        <button type="button" className="back-btn" aria-label="Back" onClick={() => navigate(-1)}>
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
      )}
      {icon && <FontAwesomeIcon icon={icon} style={{ color: '#e5b94a' }} />}
      {title}
    </h2>
  );
}

export function BottomNav() {
  const unread = useSelector(selectUnreadCount);
  const claimable = useSelector(selectClaimableCount);
  const items = [
    { to: '/', icon: faHouse, label: 'Home', end: true },
    { to: '/rooms', icon: faDoorOpen, label: 'Rooms' },
    { to: '/store', icon: faBagShopping, label: 'Store' },
    { to: '/leaderboard', icon: faTrophy, label: 'Ranks' },
    { to: '/notifications', icon: faBell, label: 'Alerts', badge: unread },
    { to: '/profile', icon: faUser, label: 'Me', badge: claimable },
  ];
  return (
    <nav className="bottom-nav nx-nav" aria-label="Main">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => (isActive ? 'active' : '')}>
          <FontAwesomeIcon icon={i.icon} />
          {i.label}
          {i.badge > 0 && <span className="nx-count nx-nav__badge">{i.badge}</span>}
        </NavLink>
      ))}
    </nav>
  );
}

export function TopBar({ onMenu }) {
  const level = useSelector(selectLevel);
  const unread = useSelector(selectUnreadCount);
  return (
    <header className="nx-top" data-testid="topbar">
      <button type="button" className="nx-top__btn nx-top__menu" aria-label="Open menu" aria-haspopup="dialog" onClick={onMenu}><FontAwesomeIcon icon={faBars} /></button>
      <Link to="/" className="nx-top__logo" aria-label="29 Card Game home"><img src="/assets/logo-29-small.png" alt="29 Card Game" height="46" /></Link>
      <Link to="/profile" className="nx-top__btn nx-top__shield" aria-label={`Level ${level.level}`}><FontAwesomeIcon icon={faShieldHalved} /></Link>
      <Link to="/notifications" className="nx-top__btn" aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}>
        <FontAwesomeIcon icon={faBell} />
        {unread > 0 && <span className="nx-top__dot" aria-hidden="true" />}
      </Link>
      <span className="nx-coinpill">
        <CoinChip compact />
        <Link to="/store" className="nx-coinpill__plus" aria-label="Get more coins"><FontAwesomeIcon icon={faPlus} /></Link>
      </span>
    </header>
  );
}

export function AppShell() {
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  useEffect(() => { setMenu(false); releaseStaleBodyLock(); }, [location.pathname]);
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <AnimatedBackground variant="app" />
      <TopBar onMenu={() => setMenu(true)} />
      <div className="page" id="main">
        <PageTransition pageKey={location.pathname}>
          <SectionBoundary name="page" resetKey={location.pathname}><Outlet /></SectionBoundary>
        </PageTransition>
      </div>
      <BottomNav />
      <SideDrawer open={menu} onClose={() => setMenu(false)} />
      <DailyRewardModal />
      <LevelUpModal />
    </>
  );
}
export function ProtectedRoute({ children }) {
  const authed = useSelector(selectIsAuthenticated);
  const location = useLocation();
  if (!authed) return <Navigate to="/splash" replace state={{ from: location }} />;
  return children || <Outlet />;
}

export function PublicOnlyRoute({ children }) {
  const authed = useSelector(selectIsAuthenticated);
  if (authed) return <Navigate to="/" replace />;
  return children || <Outlet />;
}

export const BackLink = ({ to, children }) => <Link to={to}>{children}</Link>;

