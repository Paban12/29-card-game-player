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

import { normMobile } from '../utils/validate';
import { useValidatedForm, serverErrors, StrengthMeter, FieldError, errText } from './authForms';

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
  const f = useValidatedForm({ identifier: '', password: '' }, { identifier: 'identifier', password: 'loginPassword' });
  const { fieldErr, boxErr } = serverErrors(auth.error, f, []);
  const submit = async (e) => {
    e.preventDefault();
    if (loading || !f.submitCheck()) return;
    try {
      await dispatch(login({ identifier: f.values.identifier.trim(), password: f.values.password })).unwrap();
      toast.success('Welcome back!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(errText(err, 'Login failed. Check your details and try again.'));
    }
  };
  return (
    <AuthShell onSubmit={submit} title="Welcome Back" subtitle="Login to your account" divider label="Login">
      <AuthInput id="identifier" label="Username, email or mobile" icon={faUser} value={f.values.identifier} onChange={f.set('identifier')} onBlur={f.blur('identifier')} error={fieldErr('identifier')} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={160} autoFocus />
      <AuthInput id="password" label="Password" icon={faLock} password value={f.values.password} onChange={f.set('password')} onBlur={f.blur('password')} error={fieldErr('password')} autoComplete="current-password" maxLength={100} />
      <AuthError>{boxErr}</AuthError>
      <button className="auth-btn auth-btn--gold" type="submit" disabled={loading} aria-busy={loading}>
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
  const f = useValidatedForm(
    { username: '', email: '', mobile: '', password: '', confirm: '' },
    { username: 'username', email: 'email', mobile: 'mobileOptional', password: 'newPassword', confirm: 'confirm' },
  );
  const { fieldErr, boxErr } = serverErrors(auth.error, f, ['username', 'email', 'mobile', 'password']);
  const submit = async (e) => {
    e.preventDefault();
    if (loading || !f.submitCheck()) return;
    const v = f.values;
    const body = { username: v.username.trim(), email: v.email.trim().toLowerCase(), password: v.password };
    if (v.mobile.trim()) body.mobile = normMobile(v.mobile);
    try {
      await dispatch(register(body)).unwrap();
      toast.success('Account created');
      navigate('/profile-setup', { replace: true });
    } catch (err) {
      toast.error(errText(err, 'Could not create the account. Try again.'));
    }
  };
  return (
    <AuthShell onSubmit={submit} back="/login" small title="Create Account" subtitle="Join now and start playing 29 Card Game" label="Create account">
      <AuthInput id="username" label="Username" icon={faUser} hint="3-30 letters, numbers, _ . -" value={f.values.username} onChange={f.set('username')} onBlur={f.blur('username')} error={fieldErr('username')} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={30} autoFocus />
      <AuthInput id="email" type="email" inputMode="email" label="Email" icon={faEnvelope} value={f.values.email} onChange={f.set('email')} onBlur={f.blur('email')} error={fieldErr('email')} autoComplete="email" autoCapitalize="none" maxLength={160} />
      <AuthInput id="mobile" type="tel" inputMode="tel" label="Mobile (optional)" icon={faMobileScreenButton} value={f.values.mobile} onChange={f.set('mobile')} onBlur={f.blur('mobile')} error={fieldErr('mobile')} autoComplete="tel" maxLength={18} />
      <AuthInput id="password" label="Password" icon={faLock} password hint="8+ characters, with a letter and a number" value={f.values.password} onChange={f.set('password')} onBlur={f.blur('password')} error={fieldErr('password')} autoComplete="new-password" maxLength={100} />
      <StrengthMeter value={f.values.password} />
      <AuthInput id="confirm" label="Confirm password" icon={faLock} password value={f.values.confirm} onChange={f.set('confirm')} onBlur={f.blur('confirm')} error={fieldErr('confirm')} autoComplete="new-password" maxLength={100} />
      <AuthError>{boxErr}</AuthError>
      <button className="auth-btn auth-btn--gold" type="submit" disabled={loading} aria-busy={loading}>
        <FontAwesomeIcon icon={faUserPlus} /> {loading ? 'Creating...' : 'Register'}
      </button>
      <p className="auth-foot">Already have an account? <Link to="/login">Login</Link></p>
    </AuthShell>
  );
}

export function MobileLogin() {
  const { dispatch, auth, loading } = useAuthForm();
  const navigate = useNavigate();
  const sent = auth.otpSent;
  const f = useValidatedForm({ mobile: '', otp: '' }, sent ? { mobile: 'mobile', otp: 'otp' } : { mobile: 'mobile' });
  const { fieldErr, boxErr } = serverErrors(auth.error, f, sent ? ['mobile', 'otp'] : ['mobile']);
  const send = async (e) => {
    if (e) e.preventDefault();
    if (loading || !f.submitCheck()) return;
    try {
      await dispatch(requestOtp(normMobile(f.values.mobile))).unwrap();
      toast.success('Code sent to your mobile');
    } catch (err) {
      toast.error(errText(err, 'Could not send the code. Try again.'));
    }
  };
  const verify = async (e) => {
    e.preventDefault();
    if (loading || !f.submitCheck()) return;
    try {
      await dispatch(verifyOtp({ mobile: normMobile(f.values.mobile), otp: String(f.values.otp).trim() })).unwrap();
      toast.success('Welcome!');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(errText(err, 'That code did not work. Try again.'));
    }
  };
  return (
    <AuthShell onSubmit={sent ? verify : send} back="/login" small title="Login with mobile" subtitle={sent ? 'Enter the 6-digit code we sent you' : 'We will send a one-time code to your mobile'} label="Login with mobile">
      <AuthInput id="mobile" type="tel" inputMode="tel" label="Mobile number" icon={faMobileScreenButton} hint={sent ? null : '8-15 digits, e.g. +919876543210'} value={f.values.mobile} onChange={f.set('mobile')} onBlur={f.blur('mobile')} error={fieldErr('mobile')} disabled={sent} autoComplete="tel" maxLength={18} autoFocus={!sent} />
      {sent && (
        <div className={`auth-field ${fieldErr('otp') ? 'auth-field--error' : ''}`}>
          <OtpInput value={f.values.otp} onChange={f.set('otp')} autoFocus />
          <FieldError id="otp" error={fieldErr('otp')} />
        </div>
      )}
      <AuthError>{boxErr}</AuthError>
      <button className="auth-btn auth-btn--gold" type="submit" disabled={loading} aria-busy={loading}>
        <FontAwesomeIcon icon={sent ? faPlay : faPaperPlane} /> {loading ? 'Please wait...' : sent ? 'Verify OTP' : 'Send OTP'}
      </button>
      {sent && <button type="button" className="auth-btn auth-btn--green" disabled={loading} onClick={() => send()}>Resend OTP</button>}
      <p className="auth-foot"><Link to="/login">Use password instead</Link></p>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const { dispatch, auth, loading } = useAuthForm();
  const f = useValidatedForm({ email: '' }, { email: 'email' });
  const { fieldErr, boxErr } = serverErrors(auth.error, f, ['email']);
  const submit = async (e) => {
    e.preventDefault();
    if (loading || !f.submitCheck()) return;
    try {
      await dispatch(forgotPassword(f.values.email.trim().toLowerCase())).unwrap();
      toast.success('Check your email for the reset link');
    } catch (err) {
      toast.error(errText(err, 'Could not send the link. Try again.'));
    }
  };
  return (
    <AuthShell onSubmit={submit} back="/login" small title="Forgot Password" subtitle={auth.resetSent ? null : 'Enter your registered email to receive a password reset link'} label="Forgot password">
      {auth.resetSent ? (
        <p className="auth-sent" role="status"><FontAwesomeIcon icon={faPaperPlane} /> If that email exists, a reset link has been sent.</p>
      ) : (
        <>
          <AuthInput id="email" type="email" inputMode="email" label="Email" icon={faEnvelope} value={f.values.email} onChange={f.set('email')} onBlur={f.blur('email')} error={fieldErr('email')} autoComplete="email" autoCapitalize="none" maxLength={160} autoFocus />
          <AuthError>{boxErr}</AuthError>
          <button className="auth-btn auth-btn--gold" type="submit" disabled={loading} aria-busy={loading}>
            <FontAwesomeIcon icon={faPaperPlane} /> {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </>
      )}
      <Link to="/login" className="auth-back-link"><FontAwesomeIcon icon={faArrowLeft} /> Back to Login</Link>
    </AuthShell>
  );
}
