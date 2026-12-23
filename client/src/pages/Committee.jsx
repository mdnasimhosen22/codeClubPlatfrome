import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { committeeApi } from '../api/content.js';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';

/**
 * /committee — current committee + advisors, archived by year.
 */
export default function Committee() {
  const [year, setYear] = useState('all');

  const years = useQuery({ queryKey: ['committee-years'], queryFn: committeeApi.years });
  const members = useQuery({
    queryKey: ['committee', year],
    queryFn: () => committeeApi.list(year === 'all' ? {} : { year }),
  });

  const committee = members.data?.filter((m) => m.type === 'committee') || [];
  const advisors = members.data?.filter((m) => m.type === 'advisor') || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Committee</h1>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="input w-auto">
          <option value="all">All years</option>
          {years.data?.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {members.isLoading && <Spinner fullPage label="Loading committee..." />}
      {members.isError && <Alert type="error">Failed to load committee.</Alert>}

      <Section title="Current Committee" members={committee} />
      <Section title="Advisors & Faculty" members={advisors} />
    </div>
  );
}

function Section({ title, members }) {
  if (!members.length) return <EmptyState title={title} description="No members listed." />;
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m) => (
          <Card key={m._id} className="flex items-center gap-4 p-5">
            {m.photo?.url ? (
              <img src={m.photo.url} alt={m.name} className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                {m.name[0]}
              </span>
            )}
            <div>
              <p className="font-medium text-slate-900 dark:text-white">{m.name}</p>
              <p className="text-sm text-brand-600 dark:text-brand-400">{m.position}</p>
              {m.bio && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{m.bio}</p>}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
