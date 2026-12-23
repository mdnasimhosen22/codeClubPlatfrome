import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ExternalLink, Trophy } from 'lucide-react';
import { contestsApi } from '../api/contests.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import CountdownTimer from '../components/ui/CountdownTimer.jsx';

function formatDate(d) {
  return new Date(d).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' });
}

export default function ContestDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const { data: contest, isLoading, isError } = useQuery({
    queryKey: ['contest', slug],
    queryFn: () => contestsApi.get(slug),
  });

  const register = useMutation({
    mutationFn: () => contestsApi.register(slug),
    onSuccess: (res) => push({ type: 'success', message: res.message }),
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  if (isLoading) return <Spinner fullPage label="Loading contest..." />;
  if (isError) return <Alert type="error">Contest not found.</Alert>;

  const handleRegister = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/contests/${slug}` } } });
      return;
    }
    register.mutate();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3">
        <Trophy className="h-8 w-8 text-brand-600" />
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{contest.title}</h1>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Details</h2>
            <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-300">{contest.description}</p>
            <p className="mt-3 text-sm text-slate-500">Start: {formatDate(contest.start)}</p>
            <p className="text-sm text-slate-500">End: {formatDate(contest.end)}</p>
            {contest.rules && (
              <p className="mt-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{contest.rules}</p>
            )}
            {contest.externalUrl && (
              <a href={contest.externalUrl} target="_blank" rel="noreferrer" className="btn-secondary mt-4">
                <ExternalLink className="h-4 w-4" /> Go to contest
              </a>
            )}
          </Card>

          {contest.problems?.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Problems</h2>
              <ul className="mt-3 space-y-2">
                {contest.problems.map((p, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    {p.label && <span className="font-mono font-bold text-brand-600">{p.label}</span>}
                    {p.url ? <a href={p.url} target="_blank" rel="noreferrer" className="hover:underline">{p.title}</a> : p.title}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <Card className="h-fit p-6">
          <div className="text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">Status</p>
            <p className="text-lg font-semibold capitalize text-slate-900 dark:text-white">{contest.status}</p>
          </div>
          {contest.status === 'upcoming' && (
            <div className="mt-3 text-center">
              <p className="text-xs text-slate-500">Starts in</p>
              <CountdownTimer target={contest.start} />
            </div>
          )}
          <div className="mt-3 text-center text-sm text-slate-500">
            {contest.registeredCount} registered
          </div>
          {contest.status !== 'ended' && (
            <Button onClick={handleRegister} loading={register.isPending} className="mt-4 w-full" disabled={contest.isRegistered}>
              {contest.isRegistered ? 'Registered' : 'Register'}
            </Button>
          )}
        </Card>
      </div>

      {/* Standings */}
      {contest.standings?.length > 0 && (
        <Card className="mt-6 p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Standings</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500 dark:border-slate-700">
                <th className="py-2">Rank</th>
                <th className="py-2">Name</th>
                <th className="py-2">Score</th>
                <th className="py-2">Points</th>
              </tr>
            </thead>
            <tbody>
              {contest.standings.map((r) => (
                <tr key={r._id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 font-mono">{r.rank ?? '—'}</td>
                  <td className="py-2">{r.user?.name}</td>
                  <td className="py-2">{r.score}</td>
                  <td className="py-2 text-brand-600">+{r.pointsAwarded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
