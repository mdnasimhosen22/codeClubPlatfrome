import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { eventsApi } from '../api/events.js';
import EventCard from '../components/EventCard.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Alert from '../components/ui/Alert.jsx';

/**
 * /events — upcoming and past events with a simple filter.
 */
export default function EventsList() {
  const [filter, setFilter] = useState('upcoming');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['events', filter],
    queryFn: () => eventsApi.list(filter === 'upcoming' ? { upcoming: 'true' } : {}),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Events</h1>
        <div className="flex gap-2">
          {['upcoming', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                filter === f
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <Spinner fullPage label="Loading events..." />}
      {isError && <Alert type="error">Failed to load events.</Alert>}

      {data?.data?.length === 0 && <EmptyState title="No events" description="Check back soon for new events." />}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data?.data?.map((event) => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
    </div>
  );
}
