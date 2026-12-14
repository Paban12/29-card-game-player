import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  clearAuthError,
  forgotPassword,
  login,
  register,
  requestOtp,
  selectAuth,
  verifyOtp,
} from '../features/auth/authSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCircleExclamation, faCircleInfo, faKey, faLock, faMobileScreenButton, faPaperPlane, faPlay, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import { faEnvelope, faEye, faEyeSlash, faUser } from '@fortawesome/free-regular-svg-icons';
import { OtpInput } from '../components/common/Forms';
import { updateSettings, selectSettings } from '../features/settings/settingsSlice';
import { selectIsAuthenticated } from '../features/auth/authSlice';
import { AnimatedBackground } from '../components/fx/Fx';
import PlayingCard from '../components/game/PlayingCard';
import { BidArt, RobotArt, TeamArt } from '../components/art/OnboardArt';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useAuthForm() {
  const dispatch = useDispatch();
  const auth = useSelector(selectAuth);
  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);
  return { dispatch, auth, loading: auth.status === 'loading' };
}

export function Splash() {
  const navigate = useNavigate();
  const authed = useSelector(selectIsAuthenticated);
  const { onboarded } = useSelector(selectSettings);
  useEffect(() => {
    const t = setTimeout(() => navigate(authed ? '/' : onboarded ? '/login' : '/onboarding', { replace: true }), 1400);
    return () => clearTimeout(t);
  }, [authed, onboarded, navigate]);
  return (
    <div className="page page--center splash"><AnimatedBackground variant="auth" />
      <div className="splash__fan" aria-hidden="true">{['AS', 'KH', 'QD', 'JC'].map((c) => <PlayingCard key={c} card={c} />)}</div>
      <div className="logo">29</div>
      <div className="logo-sub">The classic card game, online</div>
      <div className="spinner" />
    </div>
  );
}

const SLIDES = [
  { t: 'Play with a partner', d: 'Four players, two teams. Your partner sits opposite you.', Art: TeamArt },
  { t: 'Bid and pick a hidden trump', d: 'Win the bid, secretly choose trump, then lead your team to victory.', Art: BidArt },
  { t: 'Never wait for a table', d: 'Robots fill empty seats so a game always starts.', Art: RobotArt },
];

export function Onboarding() {
  const [i, setI] = useState(0);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const last = i === SLIDES.length - 1;
  const finish = () => {
    dispatch(updateSettings({ onboarded: true }));
    navigate('/login', { replace: true });
  };
  return (
    <div className="page page--center"><AnimatedBackground variant="auth" />
      <div className="onboard">
        <div className="onboard__slide" key={i}>
          <div className="onboard__art">{(() => { const Art = SLIDES[i].Art; return <Art />; })()}</div>
          <h2>{SLIDES[i].t}</h2>
          <p className="muted">{SLIDES[i].d}</p>
        </div>
        <div className="onboard__dots" aria-label={`Slide ${i + 1} of ${SLIDES.length}`}>{SLIDES.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button type="button" className="btn btn--ghost" onClick={finish}>Skip</button>
          <button type="button" className="btn btn--primary" onClick={() => (last ? finish() : setI(i + 1))}>
            {last ? 'Get started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}

const LOGO = '/assets/logo-29-auth.png';

function Suit({ kind }) {
  const d = kind === 'spade'
    ? 'M50 4C38 24 6 40 6 64c0 14 10 24 23 24 8 0 14-3 18-9-1 9-4 15-11 20h28c-7-5-10-11-11-20 4 6 10 9 18 9 13 0 23-10 23-24C94 40 62 24 50 4z'
    : 'M50 92C20 66 4 50 4 30 4 16 15 6 28 6c9 0 17 5 22 13 5-8 13-13 22-13 13 0 24 10 24 20 0 20-16 36-46 66z';
  return <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d={d} fill="currentColor" /></svg>;
}

function AuthShell({ children, onSubmit, back, small, title, subtitle, divider, className = '', label }) {
  const navigate = useNavigate();
  return (
    <div className="auth-page">
      <form className={`auth-panel ${small ? 'auth-panel--compact' : ''} ${className}`} onSubmit={onSubmit} noValidate aria-label={label || title}>
        <span className="auth-panel__suit auth-panel__suit--spade"><Suit kind="spade" /></span>
        <span className="auth-panel__suit auth-panel__suit--heart"><Suit kind="heart" /></span>
        <i className="auth-panel__streak auth-panel__streak--tl" aria-hidden="true" />
        <i className="auth-panel__streak auth-panel__streak--br" aria-hidden="true" />
        {/* Top-left back button removed by request; each screen has a text link back to Login. */}
        <header className="auth-head">
          <img className="auth-logo" src={LOGO} alt="29 Card Game" width="720" height="510" />
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="auth-sub">{subtitle}</p>}
          {divider && <div className="auth-divider" aria-hidden="true"><i /><span className="auth-divider__suit"><Suit kind="spade" /></span><i /></div>}
        </header>
        {children}
      </form>
    </div>
  );
}

function AuthInput({ id, label, icon, error, hint, password, ...rest }) {
  const [show, setShow] = useState(false);
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={`auth-field ${error ? 'auth-field--error' : ''}`}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className="auth-input">
        <FontAwesomeIcon icon={icon} className="auth-input__icon" fixedWidth />
        <input id={id} name={id} placeholder={label} aria-invalid={!!error} aria-describedby={describedBy} {...rest} type={password ? (show ? 'text' : 'password') : rest.type} {...(password ? { autoCapitalize: 'none', spellCheck: false } : {})} />
        {password && (
          <button type="button" className="auth-input__toggle" aria-pressed={show} aria-controls={id} onClick={() => setShow((s) => !s)}>
            <FontAwesomeIcon icon={show ? faEyeSlash : faEye} />
            <span>{show ? 'Hide' : 'Show'}</span>
          </button>
        )}
      </div>
      {error ? (
        <span className="auth-msg auth-msg--error" id={`${id}-err`} role="alert"><FontAwesomeIcon icon={faCircleExclamation} /> {error}</span>
      ) : hint ? (
        <span className="auth-msg auth-msg--hint" id={`${id}-hint`}><FontAwesomeIcon icon={faCircleInfo} /> {hint}</span>
      ) : null}
    </div>
  );
}

const AuthError = ({ children }) => (children ? <div className="auth-msg auth-msg--error auth-msg--block" role="alert"><FontAwesomeIcon icon={faCircleExclamation} /> {children}</div> : null);

export function Login() {
  const { dispatch, auth, loading } = useAuthForm();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const check = (f) => {
    const er = {};
    if (!f.identifier.trim()) er.identifier = 'Enter your username, email or mobile';
    if (!f.password) er.password = 'Enter your password';
    return er;
  };
  const blur = (k) => () => setErrors((prev) => ({ ...prev, [k]: check(form)[k] }));
  const submit = async (e) => {
    e.preventDefault();
    const er = check(form);
    setErrors(er);
    if (Object.keys(er).length) return;
    try {
      await dispatch(login({ identifier: form.identifier.trim(), password: form.password })).unwrap();
      navigate('/', { replace: true });
    } catch {
      /* error shown from state */
    }
  };
  return (
    <AuthShell onSubmit={submit} title="Welcome Back" subtitle="Login to your account" divider label="Login">
      <AuthInput id="identifier" label="Username, email or mobile" icon={faUser} value={form.identifier} onChange={set('identifier')} onBlur={blur('identifier')} error={errors.identifier} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
      <AuthInput id="password" label="Password" icon={faLock} password value={form.password} onChange={set('password')} onBlur={blur('password')} error={errors.password} autoComplete="current-password" />
      <AuthError>{auth.error}</AuthError>
      <button className="auth-btn auth-btn--gold" type="submit" disabled={loading}>
        <FontAwesomeIcon icon={faPlay} /> {loading ? 'Signing in...' : 'Login'}
      </button>
      <Link to="/otp" className="auth-btn auth-btn--green"><FontAwesomeIcon icon={faMobileScreenButton} /> Login with mobile OTP</Link>
      <div className="auth-links">
        <Link to="/forgot-password"><FontAwesomeIcon icon={faKey} /> Forgot password?</Link>
        <i aria-hidden="true" />
        <Link to="/register"><FontAwesomeIcon icon={faUserPlus} /> Create account</Link>
      </div>
    </AuthShell>
  );
}

export function Register() {
  const { dispatch, auth, loading } = useAuthForm();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', mobile: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const check = (f) => {
    const er = {};
    if (f.username.trim().length < 3) er.username = 'Username must be at least 3 characters';
    if (!emailRe.test(f.email)) er.email = 'Enter a valid email';
    if (f.mobile && !/^\+?\d{8,15}$/.test(f.mobile)) er.mobile = 'Enter a valid mobile number';
    if (f.password.length < 8) er.password = 'Password must be at least 8 characters';
    if (f.password !== f.confirm) er.confirm = 'Passwords do not match';
    return er;
  };
  const blur = (k) => () => setErrors((prev) => ({ ...prev, [k]: check(form)[k] }));
  const submit = async (e) => {
    e.preventDefault();
    const er = check(form);
    setErrors(er);
    if (Object.keys(er).length) return;
    const body = { username: form.username.trim(), email: form.email.trim(), password: form.password };
    if (form.mobile) body.mobile = form.mobile;
    try {
      await dispatch(register(body)).unwrap();
      toast.success('Account created');
      navigate('/profile-setup', { replace: true });
    } catch {
      /* shown from state */
    }
  };
  return (
    <AuthShell onSubmit={submit} back="/login" small title="Create Account" subtitle="Join now and start playing 29 Card Game" label="Create account">
      <AuthInput id="username" label="Username" icon={faUser} value={form.username} onChange={set('username')} onBlur={blur('username')} error={errors.username} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
      <AuthInput id="email" type="email" inputMode="email" label="Email" icon={faEnvelope} value={form.email} onChange={set('email')} onBlur={blur('email')} error={errors.email} autoComplete="email" autoCapitalize="none" />
      <AuthInput id="mobile" type="tel" inputMode="tel" label="Mobile (optional)" icon={faMobileScreenButton} value={form.mobile} onChange={set('mobile')} onBlur={blur('mobile')} error={errors.mobile} autoComplete="tel" />
      <AuthInput id="password" label="Password" icon={faLock} password hint="At least 8 characters" value={form.password} onChange={set('password')} onBlur={blur('password')} error={errors.password} autoComplete="new-password" />
      <AuthInput id="confirm" label="Confirm password" icon={faLock} password value={form.confirm} onChange={set('confirm')} onBlur={blur('confirm')} error={errors.confirm} autoComplete="new-password" />
      <AuthError>{auth.error}</AuthError>
      <button className="auth-btn auth-btn--gold" type="submit" disabled={loading}>
        <FontAwesomeIcon icon={faUserPlus} /> {loading ? 'Creating...' : 'Register'}
      </button>
      <p className="auth-foot">Already have an account? <Link to="/login">Login</Link></p>
    </AuthShell>
  );
}

export function MobileLogin() {
  const { dispatch, auth, loading } = useAuthForm();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState('');
  const sent = auth.otpSent;
  const send = async (e) => {
    e.preventDefault();
    if (!/^\+?\d{8,15}$/.test(mobile)) return setErr('Enter a valid mobile number');
    setErr('');
    dispatch(requestOtp(mobile));
  };
  const verify = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) return setErr('Enter the 6-digit code you received');
    setErr('');
    try {
      await dispatch(verifyOtp({ mobile, otp })).unwrap();
      navigate('/', { replace: true });
    } catch {
      /* state */
    }
  };
  return (
    <AuthShell onSubmit={sent ? verify : send} back="/login" small title="Login with mobile" subtitle={sent ? 'Enter the 6-digit code we sent you' : 'We will send a one-time code to your mobile'} label="Login with mobile">
      <AuthInput id="mobile" type="tel" inputMode="tel" label="Mobile number" icon={faMobileScreenButton} value={mobile} onChange={(e) => setMobile(e.target.value)} disabled={sent} autoComplete="tel" autoFocus={!sent} />
      {sent && <OtpInput value={otp} onChange={setOtp} autoFocus />}
      <AuthError>{err || auth.error}</AuthError>
      <button className="auth-btn auth-btn--gold" type="submit" disabled={loading}>
        <FontAwesomeIcon icon={sent ? faPlay : faPaperPlane} /> {sent ? 'Verify OTP' : 'Send OTP'}
      </button>
      {sent && <button type="button" className="auth-btn auth-btn--green" onClick={() => dispatch(requestOtp(mobile))}>Resend OTP</button>}
      <p className="auth-foot"><Link to="/login">Use password instead</Link></p>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const { dispatch, auth, loading } = useAuthForm();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!emailRe.test(email)) return setErr('Enter a valid email');
    setErr('');
    dispatch(forgotPassword(email));
  };
  return (
    <AuthShell onSubmit={submit} back="/login" small title="Forgot Password" subtitle={auth.resetSent ? null : 'Enter your registered email to receive a password reset link'} label="Forgot password">
      {auth.resetSent ? (
        <p className="auth-sent" role="status"><FontAwesomeIcon icon={faPaperPlane} /> If that email exists, a reset link has been sent.</p>
      ) : (
        <>
          <AuthInput id="email" type="email" inputMode="email" label="Email" icon={faEnvelope} value={email} onChange={(e) => setEmail(e.target.value)} error={err || undefined} autoComplete="email" autoCapitalize="none" autoFocus />
          <AuthError>{auth.error}</AuthError>
          <button className="auth-btn auth-btn--gold" type="submit" disabled={loading}>
            <FontAwesomeIcon icon={faPaperPlane} /> Send Reset Link
          </button>
        </>
      )}
      <Link to="/login" className="auth-back-link"><FontAwesomeIcon icon={faArrowLeft} /> Back to Login</Link>
    </AuthShell>
  );
}
