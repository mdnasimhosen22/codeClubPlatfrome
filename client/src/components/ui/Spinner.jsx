import { Loader2 } from 'lucide-react';

/**
 * Loading spinner, optionally full-page or inline.
 */
export default function Spinner({ fullPage = false, label = 'Loading...' }) {
  if (fullPage) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
          <span className="text-sm">{label}</span>
        </div>
      </div>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </span>
  );
}
