import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { leaderboardApi } from '../api/contests.js';
import { wingsApi } from '../api/wings.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Card from '../components/ui/Card.jsx';

export default function Leaderboard() {
  const [scope, setScope] = useState('overall');
  const [wingId, setWingId] = useState('');

  const wings = useQuery({ queryKey: ['wings'], queryFn: wingsApi.list });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['leaderboard', scope, wingId],
    queryFn: () => leaderboardApi.get({ scope, wingId: scope === 'wing' ? wingId : undefined }),
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">Leaderboard</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        {['overall', 'monthly', 'wing'].map((s) => (
          <button
            key={s}
            onClick={() => setScope(s)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
              scope === s
                ? 'bg-brand-600 text-white'
                : 'border border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {s}
          </button>
        ))}
        {scope === 'wing' && (
          <select value={wingId} onChange={(e) => setWingId(e.target.value)} className="input w-auto">
            <option value="">Select wing</option>
            {wings.data?.map((w) => (
              <option key={w._id} value={w._id}>{w.name}</option>
            ))}
          </select>
        )}
      </div>

      {isLoading && <Spinner fullPage label="Loading leaderboard..." />}
      {isError && <Alert type="error">Failed to load leaderboard.</Alert>}
      {data?.length === 0 && <EmptyState title="No rankings yet" />}

      <Card className="overflow-hidden">
        {data?.map((row, i) => (
          <div
            key={row.id}
            className={`flex items-center gap-4 px-5 py-3 ${i % 2 ? 'bg-slate-50 dark:bg-slate-900/40' : ''}`}
          >
            <span className={`w-8 text-center font-mono font-bold ${
              row.rank === 1 ? 'text-amber-500' : row.rank === 2 ? 'text-slate-400' : row.rank === 3 ? 'text-orange-400' : 'text-slate-500'
            }`}>
              {row.rank}
            </span>
            {row.avatar?.url ? (
              <img src={row.avatar.url} alt={row.name} className="h-9 w-9 rounded-full object-cover" />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                {row.name?.[0]}
              </span>
            )}
            <div className="flex-1">
              <p className="font-medium text-slate-900 dark:text-white">{row.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {row.solveStats?.easy ?? 0}E · {row.solveStats?.medium ?? 0}M · {row.solveStats?.hard ?? 0}H
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-brand-600">
                {scope === 'monthly' && row.monthlyPoints != null ? row.monthlyPoints : row.totalPoints}
              </p>
              <p className="text-xs text-slate-500">pts</p>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
