import { useState, forwardRef, useId } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * PasswordInput — accessible password field with show/hide eye toggle.
 *
 * Props (pass-through to the underlying <input>):
 *   label, hint, error, id, autoComplete, placeholder, required, ...
 *
 * The eye toggle button is keyboard-accessible (Space/Enter) and
 * labelled via aria-label + aria-pressed for screen readers.
 */
const PasswordInput = forwardRef(function PasswordInput(
  { label, hint, error, id, className = '', value, onChange, ...rest },
  ref
) {
  const [show, setShow] = useState(false);
  const reactId = useId();
  const fieldId = id || reactId;
  const errId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const describedBy = [error ? errId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div>
      {label && <label className="label" htmlFor={fieldId}>{label}</label>}
      <div className="relative">
        <input
          ref={ref}
          id={fieldId}
          type={show ? 'text' : 'password'}
          className={`input pr-11 ${error ? 'input-error' : ''} ${className}`}
          value={value}
          onChange={onChange}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          autoComplete={rest.autoComplete || 'current-password'}
          spellCheck={false}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg
                     grid place-items-center text-ink-subtle hover:text-indigo-600
                     hover:bg-indigo-50 transition-colors"
          tabIndex={0}
        >
          {show ? (
            <EyeOff size={18} strokeWidth={2} />
          ) : (
            <Eye size={18} strokeWidth={2} />
          )}
        </button>
      </div>
      {hint && !error && <p id={hintId} className="form-hint">{hint}</p>}
      {error && <p id={errId} className="form-error">{error}</p>}
    </div>
  );
});

export default PasswordInput;
