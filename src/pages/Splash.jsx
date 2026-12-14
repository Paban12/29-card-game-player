import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectSettings } from '../features/settings/settingsSlice';
import { selectIsAuthenticated } from '../features/auth/authSlice';
import Suit from '../components/art/Suits';
import { useAnimationsEnabled } from '../utils/useAnimations';
import { TIPS } from '../utils/rank';

export const SPLASH_MS = 2400;
export const SPLASH_FAST_MS = 500;
export const SPLASH_FADE_MS = 250;

/** Splash logo: crown, four aces, gold 29, laurel and the red ribbon (image), scaling in with a soft glow. */
export function FanLogo({ animate = true }) {
  return (
    <div className={`nx-splash__logo ${animate ? 'nx-splash__logo--anim' : ''}`} data-testid="splash-logo">
      <img src="/assets/logo-29.png" alt="29 Card Game" width="280" />
    </div>
  );
}
export default function Splash() {
  const navigate = useNavigate();
  const authed = useSelector(selectIsAuthenticated);
  const { onboarded } = useSelector(selectSettings);
  const animate = useAnimationsEnabled();
  const total = animate ? SPLASH_MS : SPLASH_FAST_MS;
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);

  useEffect(() => {
    const start = Date.now();
    const tick = setInterval(() => setPct(Math.min(100, Math.round(((Date.now() - start) / total) * 100))), 40);
    const fade = setTimeout(() => setLeaving(true), total);
    const go = setTimeout(() => navigate(authed ? '/' : onboarded ? '/login' : '/onboarding', { replace: true }), total + (animate ? SPLASH_FADE_MS : 0));
    return () => { clearInterval(tick); clearTimeout(fade); clearTimeout(go); };
  }, [authed, onboarded, navigate, total, animate]);

  return (
    <div className={`nx-splash ${leaving ? 'nx-splash--leave' : ''}`} data-testid="splash">
      <div className="nx-splash__rays" aria-hidden="true" />
      <Suit kind="spade" size={64} className="nx-splash__bg nx-splash__bg--spade" />
      <Suit kind="heart" size={56} className="nx-splash__bg nx-splash__bg--heart" />
      <Suit kind="diamond" size={44} className="nx-splash__bg nx-splash__bg--diamond" />
      <Suit kind="club" size={52} className="nx-splash__bg nx-splash__bg--club" />
      <FanLogo animate={animate} />
      <div className="nx-splash__loader">
        <div className="nx-splash__ring" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Loading" />
        <div className="nx-splash__text">Loading...</div>
      </div>
      <p className="nx-sr" data-testid="splash-tip">{tip}</p>
      <div className="nx-splash__curve" aria-hidden="true">
        <Suit kind="spade" size={64} className="nx-splash__s nx-splash__s--spade" />
        <Suit kind="heart" size={52} className="nx-splash__s nx-splash__s--heart" />
        <Suit kind="club" size={56} className="nx-splash__s nx-splash__s--club" />
        <Suit kind="diamond" size={48} className="nx-splash__s nx-splash__s--diamond" />
      </div>
    </div>
  );
}
