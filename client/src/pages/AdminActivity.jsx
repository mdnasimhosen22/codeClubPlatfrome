import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/admin.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';

export default function AdminActivity() {
  const { data, isLoading } = useQuery({ queryKey: ['activity-logs'], queryFn: () => adminApi.activityLogs({ limit: 50 }) });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Activity Log</h1>

      {isLoading && <Spinner label="Loading..." />}

      <Card className="divide-y divide-slate-100 dark:divide-slate-800">
        {data?.data?.map((log) => (
          <div key={log._id} className="flex items-center gap-3 px-4 py-3">
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {log.action}
            </span>
            <div className="flex-1">
              <p className="text-sm text-slate-800 dark:text-slate-200">{log.description}</p>
              <p className="text-xs text-slate-500">
                {log.actor?.name} · {new Date(log.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
        {data?.data?.length === 0 && <p className="p-4 text-sm text-slate-500">No activity yet.</p>}
      </Card>
    </div>
  );
}
