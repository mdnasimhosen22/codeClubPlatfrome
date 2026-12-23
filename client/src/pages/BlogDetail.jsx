import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { blogsApi } from '../api/phase4.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function BlogDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const qc = useQueryClient();

  const { data: blog, isLoading, isError } = useQuery({
    queryKey: ['blog', slug],
    queryFn: () => blogsApi.get(slug),
  });

  const like = useMutation({
    mutationFn: () => blogsApi.like(slug),
    onSuccess: () => qc.invalidateQueries(['blog', slug]),
    onError: (err) => push({ type: 'error', message: err.response?.data?.error?.message }),
  });

  if (isLoading) return <Spinner fullPage label="Loading post..." />;
  if (isError) return <Alert type="error">Post not found.</Alert>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card className="p-6 sm:p-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{blog.title}</h1>
        <p className="mt-2 text-sm text-slate-500">{blog.author?.name} · {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}</p>

        <div className="prose mt-6 whitespace-pre-wrap text-slate-700 dark:text-slate-300">
          {blog.content}
        </div>

        <div className="mt-6 flex items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
          {user && (
            <Button variant="ghost" onClick={() => like.mutate()} loading={like.isPending}>
              <Heart className="h-4 w-4" /> {blog.likes?.length || 0}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
