import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, CheckCircle2, Bookmark, EyeOff } from 'lucide-react';
import { problemsApi } from '../api/problems.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function ProblemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [comment, setComment] = useState('');

  const { data: problem, isLoading, isError } = useQuery({
    queryKey: ['problem', id],
    queryFn: () => problemsApi.get(id),
  });

  const comments = useQuery({ queryKey: ['comments', id], queryFn: () => problemsApi.comments(id) });

  const solve = useMutation({
    mutationFn: () => problemsApi.solve(id),
    onSuccess: (res) => {
      push({ type: 'success', message: `Solved! +${res.pointsAwarded} points` });
      qc.invalidateQueries(['problem', id]);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const unsolve = useMutation({
    mutationFn: () => problemsApi.unsolve(id),
    onSuccess: () => {
      push({ type: 'success', message: 'Marked unsolved' });
      qc.invalidateQueries(['problem', id]);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const bookmark = useMutation({
    mutationFn: () => problemsApi.bookmark(id),
    onSuccess: (res) => {
      push({ type: 'success', message: res.bookmarked ? 'Bookmarked' : 'Removed bookmark' });
      qc.invalidateQueries(['problem', id]);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const addComment = useMutation({
    mutationFn: () => problemsApi.addComment(id, { body: comment }),
    onSuccess: () => {
      setComment('');
      qc.invalidateQueries(['comments', id]);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  if (isLoading) return <Spinner fullPage label="Loading problem..." />;
  if (isError) return <Alert type="error">Problem not found.</Alert>;

  const requireLogin = () => {
    if (!user) navigate('/login', { state: { from: { pathname: `/problems/${id}` } } });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{problem.title}</h1>
            <div className="mt-2 flex items-center gap-2">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {problem.platform}
              </span>
              <span className="text-sm capitalize text-slate-500">{problem.difficulty}</span>
              {problem.rating && <span className="text-sm text-slate-500">Rating {problem.rating}</span>}
            </div>
          </div>
          <a href={problem.externalUrl} target="_blank" rel="noreferrer" className="btn-secondary">
            <ExternalLink className="h-4 w-4" /> Solve
          </a>
        </div>

        <div className="mt-4 flex flex-wrap gap-1">
          {(problem.tags || []).map((t) => (
            <span key={t} className="rounded bg-brand-50 px-2 py-0.5 text-xs text-brand-700 dark:bg-brand-900 dark:text-brand-300">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {user && (
            problem.solved ? (
              <Button variant="secondary" onClick={() => unsolve.mutate()} loading={unsolve.isPending}>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Solved (undo)
              </Button>
            ) : (
              <Button onClick={() => solve.mutate()} loading={solve.isPending}>
                Mark as solved
              </Button>
            )
          )}
          {user && (
            <Button variant={problem.bookmarked ? 'secondary' : 'ghost'} onClick={() => bookmark.mutate()}>
              <Bookmark className="h-4 w-4" /> {problem.bookmarked ? 'Bookmarked' : 'Bookmark'}
            </Button>
          )}
          {!user && (
            <Button onClick={requireLogin}>Log in to track</Button>
          )}
        </div>
      </Card>

      {/* Discussion */}
      <Card className="mt-6 p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Discussion</h2>
        <div className="mt-4 space-y-3">
          {comments.data?.length === 0 && <p className="text-sm text-slate-500">No comments yet.</p>}
          {comments.data?.map((c) => (
            <div key={c._id} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{c.user?.name}</p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{c.body}</p>
            </div>
          ))}
        </div>
        {user && (
          <div className="mt-4 flex gap-2">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="input flex-1"
            />
            <Button onClick={() => addComment.mutate()} loading={addComment.isPending} disabled={!comment.trim()}>
              Post
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
