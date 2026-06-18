import { useId } from 'react';

/**
 * TextField — accessible text input with label, hint, and error.
 * Mirrors the API of PasswordInput so forms can use a consistent style.
 */
export default function TextField({
  label,
  hint,
  error,
  id,
  className = '',
  value,
  onChange,
  ...rest
}) {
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
      <input
        id={fieldId}
        className={`input ${error ? 'input-error' : ''} ${className}`}
        value={value}
        onChange={onChange}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        spellCheck={false}
        {...rest}
      />
      {hint && !error && <p id={hintId} className="form-hint">{hint}</p>}
      {error && <p id={errId} className="form-error">{error}</p>}
    </div>
  );
}
