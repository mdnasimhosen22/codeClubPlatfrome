import { Inbox } from 'lucide-react';

/**
 * Empty state placeholder for lists with no data.
 */
export default function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-12 text-center dark:border-slate-700">
      <Inbox className="h-10 w-10 text-slate-300 dark:text-slate-600" />
      <h3 className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
