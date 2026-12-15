import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faScrewdriverWrench, faRotate } from '@fortawesome/free-solid-svg-icons';
import axiosInstance from '../../api/axiosInstance';
import { maintenanceBypass, maintenanceEnded, selectMaintenance } from '../../features/maintenance/maintenanceSlice';
import { bootstrapAuth, selectAuth } from '../../features/auth/authSlice';
import { startSocket } from '../../socket/socketEvents';
import useCountdown from '../../utils/useCountdown';

export const POLL_MS = 8000;

const pad = (n) => String(n).padStart(2, '0');
export const splitTime = (sec) => {
  const s = Math.max(0, sec || 0);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
};

/** Polls the public status endpoint (never blocked by maintenance). Resolves true when maintenance is over. */
export async function checkMaintenanceOver() {
  const res = await axiosInstance.get('/maintenance/status', { silent: true });
  const data = res.data?.data ?? res.data;
  return data?.active === false;
}

function Tile({ value, label }) {
  return (
    <div className="mt-tile"><b>{value}</b><span>{label}</span></div>
  );
}

/** Full-screen maintenance page: gold / green, message, countdown to the end time, auto-retry. */
export function MaintenanceScreen() {
  const dispatch = useDispatch();
  const { message, endsAt } = useSelector(selectMaintenance);
  const { left } = useCountdown(endsAt, Boolean(endsAt));
  const [checking, setChecking] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);

  const check = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setChecking(true);
    try {
      const over = await checkMaintenanceOver();
      setFailed(false);
      if (over) dispatch(maintenanceEnded());
    } catch (e) {
      setFailed(true); // server unreachable: keep the screen and try again
    } finally {
      busy.current = false;
      setChecking(false);
    }
  }, [dispatch]);

  useEffect(() => {
    const id = setInterval(check, POLL_MS);
    return () => clearInterval(id);
  }, [check]);
  // when the countdown reaches zero the server switches itself off: look right away
  useEffect(() => { if (endsAt && left === 0) check(); }, [endsAt, left, check]);

  const t = splitTime(left);
  return (
    <div className="maintenance-screen" role="alert" aria-live="polite" data-testid="maintenance-screen">
      <div className="mt-glow" aria-hidden="true" />
      <div className="mt-suits" aria-hidden="true"><span>&#9824;</span><span>&#9829;</span><span>&#9830;</span><span>&#9827;</span></div>
      <div className="mt-card">
        <div className="mt-icon"><FontAwesomeIcon icon={faScrewdriverWrench} /></div>
        <h1>We&apos;ll be right back</h1>
        <p className="mt-sub">The tables are closed for maintenance</p>
        <p className="mt-msg" data-testid="maintenance-message">{message || 'We are making the game better. Please check back soon.'}</p>
        {endsAt && left !== null && (
          <div className="mt-count" aria-label="Time left" data-testid="maintenance-countdown">
            {t.d > 0 && <Tile value={t.d} label="days" />}
            <Tile value={pad(t.h)} label="hours" />
            <Tile value={pad(t.m)} label="min" />
            <Tile value={pad(t.s)} label="sec" />
          </div>
        )}
        <button type="button" className="mt-btn" onClick={check} disabled={checking}>
          <FontAwesomeIcon icon={faRotate} spin={checking} /> {checking ? 'Checking...' : 'Check again'}
        </button>
        <p className="mt-hint">{failed ? 'Cannot reach the server right now. We keep trying.' : 'We check automatically and bring you back as soon as we are done.'}</p>
        <Link className="mt-link" to="/login" onClick={() => dispatch(maintenanceBypass())}>Tester sign-in</Link>
      </div>
    </div>
  );
}

/** Slim banner for a player who is in a running match: it may finish, no new games can start. */
export function MaintenanceBanner() {
  const { endsAt } = useSelector(selectMaintenance);
  const { left } = useCountdown(endsAt, Boolean(endsAt));
  const t = splitTime(left);
  return (
    <div className="maintenance-banner" role="status" data-testid="maintenance-banner">
      <FontAwesomeIcon icon={faScrewdriverWrench} /> Maintenance is starting. Finish this match; no new games can begin.
      {endsAt && left !== null && <b> Back in {t.h > 0 ? `${t.h}h ` : ''}{pad(t.m)}:{pad(t.s)}</b>}
    </div>
  );
}

/**
 * Shows the screen while the server reports maintenance (and reconnects the socket once it is over).
 * Inside a running match (/game/...) only the banner is shown so the match can finish.
 */
export default function MaintenanceGate() {
  const m = useSelector(selectMaintenance);
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const store = useStore();
  const { accessToken, user } = useSelector(selectAuth);
  const was = useRef(false);

  useEffect(() => {
    if (was.current && !m.active && accessToken) {
      // the app started during maintenance with a saved session: finish signing in now; otherwise just reconnect the socket
      if (!user) dispatch(bootstrapAuth());
      else startSocket(accessToken, dispatch, store.getState);
    }
    was.current = m.active;
  }, [m.active]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!m.active) return null;
  if (pathname.startsWith('/game/')) return <MaintenanceBanner />;
  if (m.bypass) return null;
  return <MaintenanceScreen />;
}
