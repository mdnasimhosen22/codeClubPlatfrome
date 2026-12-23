import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Trophy } from 'lucide-react';
import { contestsApi } from '../api/contests.js';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';
import CountdownTimer from '../components/ui/CountdownTimer.jsx';

function formatDate(d) {
  return new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function ContestsList() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['contests'],
    queryFn: () => contestsApi.list(),
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">Contests</h1>

      {isLoading && <Spinner fullPage label="Loading contests..." />}
      {isError && <Alert type="error">Failed to load contests.</Alert>}
      {data?.data?.length === 0 && <EmptyState title="No contests yet" />}

      <div className="space-y-3">
        {data?.data?.map((c) => (
          <Link key={c._id} to={`/contests/${c.slug}`}>
            <Card hover className="flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <Trophy className="h-8 w-8 text-brand-600" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <CalendarDays className="h-4 w-4" /> {formatDate(c.start)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  c.status === 'running' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                  : c.status === 'ended' ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  : 'bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300'
                }`}>
                  {c.status}
                </span>
                {c.status === 'upcoming' && (
                  <div className="mt-1 text-xs">
                    <CountdownTimer target={c.start} />
                  </div>
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
