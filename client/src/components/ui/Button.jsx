import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Reusable Button with variants: primary, secondary, danger, ghost.
 */
const Button = forwardRef(function Button(
  { variant = 'primary', loading = false, className = '', children, disabled, ...props },
  ref,
) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger:
      'inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-60',
    ghost:
      'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:outline-none dark:text-slate-200 dark:hover:bg-slate-800 disabled:opacity-60',
  };

  return (
    <button
      ref={ref}
      className={`${variants[variant] || variants.primary} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
});

export default Button;
