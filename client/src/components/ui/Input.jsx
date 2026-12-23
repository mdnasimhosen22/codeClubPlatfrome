import { forwardRef } from 'react';

/**
 * Form input with label and error text. Forwarded ref for react-hook-form.
 */
const Input = forwardRef(function Input(
  { label, error, hint, id, className = '', ...props },
  ref,
) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={`input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : ''}`}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
});

export default Input;
