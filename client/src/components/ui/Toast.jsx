import { useToast } from '../../context/ToastContext.jsx';
import { CheckCircle2, Info, XCircle, AlertTriangle, X } from 'lucide-react';

/**
 * Toast viewport rendered once in the layout.
 */
export default function ToastViewport() {
  const { toasts, remove } = useToast();
  if (!toasts.length) return null;

  const icon = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    error: <XCircle className="h-4 w-4 text-red-400" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-400" />,
    info: <Info className="h-4 w-4 text-sky-400" />,
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-slate-100 shadow-elevated dark:bg-slate-800"
        >
          {icon[t.type] || icon.info}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => remove(t.id)} className="text-slate-400 hover:text-slate-200" aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
