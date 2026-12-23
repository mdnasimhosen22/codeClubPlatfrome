import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Bookmark } from 'lucide-react';
import { problemsApi } from '../api/problems.js';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';

const DIFFICULTY_COLORS = {
  easy: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
};

const PLATFORMS = ['Codeforces', 'LeetCode', 'AtCoder', 'CodeChef'];

export default function ProblemsList() {
  const { user } = useAuth();
  const [difficulty, setDifficulty] = useState('');
  const [platform, setPlatform] = useState('');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['problems', difficulty, platform, status, search],
    queryFn: () =>
      problemsApi.list({
        difficulty: difficulty || undefined,
        platform: platform || undefined,
        status: status !== 'all' ? status : undefined,
        q: search || undefined,
      }),
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">Problems</h1>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search problems..."
          className="input w-full sm:w-64"
        />
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input w-auto">
          <option value="">All difficulty</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="input w-auto">
          <option value="">All platforms</option>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        {user && (
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto">
            <option value="all">All</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Unsolved</option>
          </select>
        )}
      </div>

      {isLoading && <Spinner fullPage label="Loading problems..." />}
      {isError && <Alert type="error">Failed to load problems.</Alert>}
      {data?.data?.length === 0 && <EmptyState title="No problems" description="Try adjusting your filters." />}

      <div className="space-y-2">
        {data?.data?.map((p) => (
          <Link key={p._id} to={`/problems/${p._id}`}>
            <Card hover className="flex items-center justify-between p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`rounded px-2 py-0.5 text-xs font-semibold ${DIFFICULTY_COLORS[p.difficulty] || ''}`}>
                    {p.difficulty}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{p.platform}</span>
                  {p.solved && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  {p.bookmarked && <Bookmark className="h-4 w-4 text-brand-500" />}
                </div>
                <p className="mt-1 truncate font-medium text-slate-900 dark:text-white">{p.title}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {(p.tags || []).slice(0, 4).map((t) => (
                    <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
