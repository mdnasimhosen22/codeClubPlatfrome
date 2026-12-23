import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

/**
 * Inline alert banner: success | error | warning | info.
 */
const styles = {
  success: { icon: CheckCircle2, cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300' },
  error: { icon: XCircle, cls: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300' },
  warning: { icon: AlertTriangle, cls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300' },
  info: { icon: Info, cls: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300' },
};

export default function Alert({ type = 'info', children, className = '' }) {
  const { icon: Icon, cls } = styles[type] || styles.info;
  return (
    <div className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${cls} ${className}`} role="alert">
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
