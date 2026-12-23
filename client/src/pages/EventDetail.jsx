import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { CalendarDays, MapPin, Users, Video, Clock } from 'lucide-react';
import { eventsApi } from '../api/events.js';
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

/**
 * /events/:slug — event details with live countdown and registration.
 */
export default function EventDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['event', slug],
    queryFn: () => eventsApi.get(slug),
  });

  const register = useMutation({
    mutationFn: () => eventsApi.register(slug),
    onSuccess: (res) => push({ type: 'success', message: res.message }),
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const cancel = useMutation({
    mutationFn: () => eventsApi.cancel(slug),
    onSuccess: (res) => push({ type: 'success', message: res.message }),
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  if (isLoading) return <Spinner fullPage label="Loading event..." />;
  if (isError) return <Alert type="error">Event not found.</Alert>;

  const { event, registeredCount, waitlistCount } = data;
  const isFull = event.capacity > 0 && registeredCount >= event.capacity;
  const isPast = new Date(event.start) < new Date();

  const handleRegister = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/events/${slug}` } } });
      return;
    }
    register.mutate();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {event.banner?.url && (
        <img src={event.banner.url} alt={event.title} className="h-64 w-full rounded-2xl object-cover" />
      )}

      <div className="mt-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{event.title}</h1>
        {event.wing && (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Hosted by <span className="font-medium text-brand-600">{event.wing.name}</span>
          </p>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">About this event</h2>
            <p className="mt-3 whitespace-pre-line text-slate-600 dark:text-slate-300">{event.description}</p>

            {event.speakers?.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-slate-900 dark:text-white">Speakers</h3>
                <ul className="mt-2 space-y-2">
                  {event.speakers.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 dark:text-slate-300">
                      <span className="font-medium">{s.name}</span>
                      {s.role && <span className="text-slate-500"> — {s.role}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </div>

        <Card className="h-fit p-6">
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <CalendarDays className="h-4 w-4 text-brand-600" />
              <span>{formatDate(event.start)}</span>
            </div>
            {event.venue && (
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <MapPin className="h-4 w-4 text-brand-600" />
                <span>{event.venue}</span>
              </div>
            )}
            {event.onlineLink && (
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Video className="h-4 w-4 text-brand-600" />
                <a href={event.onlineLink} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">Join online</a>
              </div>
            )}
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Users className="h-4 w-4 text-brand-600" />
              <span>
                {registeredCount} registered
                {event.capacity > 0 && ` / ${event.capacity} capacity`}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Clock className="h-4 w-4 text-brand-600" />
              <CountdownTimer target={event.start} />
            </div>
          </div>

          <div className="mt-5">
            {isPast ? (
              <Alert type="info">This event has ended.</Alert>
            ) : (
              <>
                <Button onClick={handleRegister} loading={register.isPending} className="w-full" disabled={isFull}>
                  {isFull ? 'Join waitlist' : 'Register'}
                </Button>
                <Button variant="ghost" onClick={() => cancel.mutate()} loading={cancel.isPending} className="mt-2 w-full">
                  Cancel registration
                </Button>
              </>
            )}
          </div>
          {waitlistCount > 0 && (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{waitlistCount} on waitlist</p>
          )}
        </Card>
      </div>
    </div>
  );
}
