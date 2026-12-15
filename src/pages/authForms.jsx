import { useState } from 'react';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import { passwordStrength, serverFieldError, validate } from '../utils/validate';

/** Form state with live checks: a box is checked when you leave it, then on every key press after that. */
export function useValidatedForm(initial, schema) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const pick = (all, only) => {
    const out = {};
    only.forEach((k) => { if (all[k]) out[k] = all[k]; });
    return out;
  };
  const set = (k) => (e) => {
    const next = { ...values, [k]: e && e.target ? e.target.value : e };
    setValues(next);
    const shown = Object.keys(touched).filter((f) => touched[f]);
    if (!shown.length) return;
    const fresh = pick(validate(schema, next), shown);
    setErrors((prev) => {
      const n = { ...prev };
      shown.forEach((f) => { delete n[f]; });
      return { ...n, ...fresh };
    });
  };
  const blur = (k) => () => {
    setTouched((p) => ({ ...p, [k]: true }));
    if (String(values[k] ?? '') === '' && !touched[k]) return; // no nagging on a box you only tabbed past
    const er = validate(schema, values);
    setErrors((prev) => {
      const n = { ...prev };
      if (er[k]) n[k] = er[k]; else delete n[k];
      return n;
    });
  };
  /** Check every box, focus the first bad one, toast a short message. True when valid. */
  const submitCheck = () => {
    const er = validate(schema, values);
    setErrors(er);
    setTouched(Object.fromEntries(Object.keys(schema).map((k) => [k, true])));
    const first = Object.keys(schema).find((k) => er[k]);
    if (!first) return true;
    const el = typeof document !== 'undefined' ? document.getElementById(first) : null;
    if (el && el.focus) el.focus();
    toast.error(Object.keys(er).length > 1 ? 'Please fix the highlighted fields' : er[first]);
    return false;
  };
  return { values, errors, set, blur, submitCheck };
}

/** Put a server error under the box it names (e.g. "Username already taken"), else in the box message. */
export function serverErrors(authError, form, fields) {
  const field = serverFieldError(authError);
  const inField = !!field && fields.includes(field);
  return {
    fieldErr: (k) => form.errors[k] || (inField && field === k ? authError : undefined),
    boxErr: inField ? null : authError,
  };
}

export function StrengthMeter({ value }) {
  if (!value) return null;
  const n = passwordStrength(value);
  const label = ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'][n];
  return (
    <div className={`auth-strength auth-strength--${n}`} aria-live="polite" data-testid="pw-strength">
      <span className="auth-strength__bar">{[0, 1, 2, 3].map((k) => <i key={k} className={k < n ? 'on' : ''} />)}</span>
      <span className="auth-strength__label">{label}</span>
    </div>
  );
}

export function FieldError({ id, error }) {
  if (!error) return null;
  return <span className="auth-msg auth-msg--error" id={`${id}-err`} role="alert"><FontAwesomeIcon icon={faCircleExclamation} /> {error}</span>;
}

export const errText = (err, fallback) => (typeof err === 'string' && err ? err : fallback);
