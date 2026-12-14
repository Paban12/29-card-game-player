import { useRef, useState } from 'react';

/** Labelled input with inline error wiring (aria-invalid + aria-describedby). */
export function Field({ id, label, error, hint, children, ...rest }) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children ? children({ id, describedBy, invalid: !!error }) : <input id={id} name={id} aria-invalid={!!error} aria-describedby={describedBy} {...rest} />}
      {error ? <span className="error-text" id={`${id}-err`} role="alert">{error}</span> : hint ? <span className="muted" id={`${id}-hint`}>{hint}</span> : null}
    </div>
  );
}

/** Password input with a show/hide toggle (the toggle is named by its text, not the field label). */
export function PasswordField({ id, label, error, hint, ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      {({ describedBy, invalid }) => (
        <div className="input-wrap">
          <input id={id} name={id} type={show ? 'text' : 'password'} aria-invalid={invalid} aria-describedby={describedBy} autoCapitalize="none" spellCheck={false} {...rest} />
          <button type="button" className="input-wrap__toggle" aria-pressed={show} aria-controls={id} onClick={() => setShow((s) => !s)}>
            {show ? 'Hide' : 'Show'}
          </button>
        </div>
      )}
    </Field>
  );
}

/** Segmented one-time-code entry: auto-advance, backspace goes back, paste fills all boxes. */
export function OtpInput({ length = 6, value = '', onChange, disabled = false, autoFocus = false, label = 'One-time password' }) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] || '');
  const emit = (arr) => onChange(arr.join('').slice(0, length));
  const focus = (i) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  const onInput = (i, e) => {
    const v = e.target.value.replace(/\D/g, '');
    if (!v) {
      const next = [...digits];
      next[i] = '';
      emit(next);
      return;
    }
    const next = [...digits];
    v.split('').slice(0, length - i).forEach((d, k) => { next[i + k] = d; });
    emit(next);
    focus(i + v.length);
  };
  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i]) {
      e.preventDefault();
      const next = [...digits];
      next[Math.max(0, i - 1)] = '';
      emit(next);
      focus(i - 1);
    } else if (e.key === 'ArrowLeft') focus(i - 1);
    else if (e.key === 'ArrowRight') focus(i + 1);
  };
  const onPaste = (e) => {
    const text = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, length);
    if (!text) return;
    e.preventDefault();
    onChange(text);
    focus(text.length >= length ? length - 1 : text.length);
  };
  return (
    <div className="field" role="group" aria-label={label}>
      <label id="otp-label">{label}</label>
      <div className="otp">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            className="otp__box"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            value={d}
            disabled={disabled}
            autoFocus={autoFocus && i === 0}
            aria-label={`Digit ${i + 1} of ${length}`}
            onChange={(e) => onInput(i, e)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onPaste={onPaste}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
    </div>
  );
}
