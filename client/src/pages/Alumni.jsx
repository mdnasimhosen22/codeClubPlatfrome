import { useQuery } from '@tanstack/react-query';
import { Linkedin, Briefcase } from 'lucide-react';
import { alumniApi } from '../api/phase4.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Card from '../components/ui/Card.jsx';

export default function Alumni() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['alumni'], queryFn: () => alumniApi.list() });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">Alumni</h1>

      {isLoading && <Spinner fullPage label="Loading alumni..." />}
      {isError && <Alert type="error">Failed to load alumni.</Alert>}
      {data?.length === 0 && <EmptyState title="No alumni yet" />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((a) => (
          <Card key={a._id} className="flex items-center gap-4 p-5">
            {a.photo?.url ? (
              <img src={a.photo.url} alt={a.name} className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                {a.name[0]}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900 dark:text-white">{a.name}</p>
              <p className="flex items-center gap-1 text-sm text-slate-500"><Briefcase className="h-3 w-3" /> {a.position} · {a.company}</p>
              <p className="text-xs text-slate-400">Batch {a.batch}</p>
              {a.linkedin && (
                <a href={a.linkedin} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-brand-600 hover:underline">
                  <Linkedin className="h-3 w-3" /> LinkedIn
                </a>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
