import { useQuery } from '@tanstack/react-query';
import { wingsApi } from '../api/wings.js';
import WingCard from '../components/WingCard.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Alert from '../components/ui/Alert.jsx';

/**
 * /wings — lists all wings as cards.
 */
export default function WingsList() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['wings'],
    queryFn: wingsApi.list,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Our Wings</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Join a division and level up with like-minded builders.
        </p>
      </div>

      {isLoading && <Spinner fullPage label="Loading wings..." />}
      {isError && <Alert type="error">Failed to load wings.</Alert>}

      {data && data.length === 0 && (
        <EmptyState title="No wings yet" description="Wings will appear here once created." />
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((wing) => (
          <WingCard key={wing._id} wing={wing} />
        ))}
      </div>
    </div>
  );
}
