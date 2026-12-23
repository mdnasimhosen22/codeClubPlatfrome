import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { blogsApi } from '../api/phase4.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Card from '../components/ui/Card.jsx';

export default function Blogs() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['blogs'], queryFn: () => blogsApi.list() });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">Blog</h1>

      {isLoading && <Spinner fullPage label="Loading posts..." />}
      {isError && <Alert type="error">Failed to load posts.</Alert>}
      {data?.data?.length === 0 && <EmptyState title="No posts yet" />}

      <div className="space-y-4">
        {data?.data?.map((b) => (
          <Link key={b._id} to={`/blog/${b.slug}`}>
            <Card hover className="p-5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{b.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{b.excerpt}</p>
              <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                <span>{b.author?.name}</span>
                <span>❤️ {b.likes?.length || 0}</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
