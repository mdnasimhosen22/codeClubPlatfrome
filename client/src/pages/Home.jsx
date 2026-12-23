import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Code2, Trophy, Users, Rocket, Megaphone } from 'lucide-react';
import { noticesApi } from '../api/content.js';
import { eventsApi } from '../api/events.js';
import { wingsApi } from '../api/wings.js';
import Card from '../components/ui/Card.jsx';
import EventCard from '../components/EventCard.jsx';
import WingCard from '../components/WingCard.jsx';

const FEATURES = [
  { icon: Code2, title: 'Learn by doing', desc: 'Hands-on wings for CP, web, app, ML, security and game dev.' },
  { icon: Trophy, title: 'Compete & rank', desc: 'Contests, leaderboards and points that reward real effort.' },
  { icon: Users, title: 'Find your people', desc: 'Join wings, collaborate on projects and grow together.' },
  { icon: Rocket, title: 'Ship & shine', desc: 'Showcase projects, publish blogs and earn certificates.' },
];

/**
 * Public home page: hero, notices, upcoming events, wings and CTA.
 */
export default function Home() {
  const notices = useQuery({ queryKey: ['notices'], queryFn: () => noticesApi.list({ limit: 3 }) });
  const events = useQuery({ queryKey: ['home-events'], queryFn: () => eventsApi.list({ upcoming: 'true', limit: 3 }) });
  const wings = useQuery({ queryKey: ['wings'], queryFn: wingsApi.list });

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white dark:from-slate-900 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-300">
            Computer Department Programming Club
          </span>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
            Where programmers are <span className="text-brand-600">made</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Join a community of builders, competitors and problem solvers. Train, compete, create and grow your career.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register" className="btn-primary px-6 py-3 text-base">Become a member</Link>
            <Link to="/wings" className="btn-secondary px-6 py-3 text-base">Explore wings</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title} hover className="p-6">
              <f.icon className="h-8 w-8 text-brand-600" />
              <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Notices */}
      {notices.data?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
          <div className="mb-4 flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-brand-600" />
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Notices</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {notices.data.map((n) => (
              <Card key={n._id} className="p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-slate-900 dark:text-white">{n.title}</p>
                  {n.pinned && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-900 dark:text-amber-300">PINNED</span>}
                </div>
                <p className="mt-1 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{n.body}</p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Upcoming events */}
      {events.data?.data?.length > 0 && (
        <section className="bg-slate-100/60 py-12 dark:bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Upcoming events</h2>
              <Link to="/events" className="text-sm font-medium text-brand-600 hover:underline">View all</Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.data.data.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Wings teaser */}
      {wings.data?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Our wings</h2>
            <Link to="/wings" className="text-sm font-medium text-brand-600 hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wings.data.slice(0, 6).map((wing) => (
              <WingCard key={wing._id} wing={wing} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="rounded-2xl bg-brand-600 p-8 text-center text-white sm:p-12">
          <h2 className="text-3xl font-bold">Ready to level up?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Create an account, verify your email and get approved by an admin to unlock contests, wings and more.
          </p>
          <Link to="/register" className="mt-6 inline-block rounded-lg bg-white px-6 py-3 text-base font-semibold text-brand-700 transition hover:bg-brand-50">
            Get started
          </Link>
        </div>
      </section>
    </div>
  );
}
