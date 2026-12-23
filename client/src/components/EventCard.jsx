import { Link } from 'react-router-dom';
import { CalendarDays, MapPin } from 'lucide-react';
import Card from './ui/Card.jsx';

const TYPE_LABELS = {
  workshop: 'Workshop',
  seminar: 'Seminar',
  contest: 'Contest',
  hackathon: 'Hackathon',
  meetup: 'Meetup',
};

function formatDate(d) {
  return new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

/**
 * Event card shown on /events and wing pages.
 */
export default function EventCard({ event }) {
  return (
    <Link to={`/events/${event.slug}`}>
      <Card hover className="h-full overflow-hidden">
        {event.banner?.url ? (
          <img src={event.banner.url} alt={event.title} className="h-28 w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-28 w-full items-center justify-center bg-gradient-to-br from-slate-500 to-slate-700 text-slate-200">
            <CalendarDays className="h-10 w-10" />
          </div>
        )}
        <div className="p-4">
          <span className="inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-900 dark:text-brand-300">
            {TYPE_LABELS[event.type] || event.type}
          </span>
          <h3 className="mt-2 line-clamp-2 font-semibold text-slate-900 dark:text-white">{event.title}</h3>
          <div className="mt-2 space-y-1 text-sm text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              {formatDate(event.start)}
            </div>
            {event.venue && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {event.venue}
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
