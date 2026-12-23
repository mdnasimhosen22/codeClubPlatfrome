import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, UserPlus, Check, X, ShieldCheck } from 'lucide-react';
import { wingsApi } from '../api/wings.js';
import { eventsApi } from '../api/events.js';
import { resourcesApi, projectsApi } from '../api/phase4.js';
import { problemsApi } from '../api/problems.js';
import ProjectSubmitModal from '../components/ProjectSubmitModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import EventCard from '../components/EventCard.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { ADMIN_ROLES } from '../utils/constants.js';

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { dateStyle: 'long' });
}

/**
 * /wings/:slug — one reusable wing page template (data-driven, not hard-coded).
 * Layout: hero → about/leadership → tabs (from enabledTabs) → manage panel.
 */
export default function WingDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: wing, isLoading, isError } = useQuery({
    queryKey: ['wing', slug],
    queryFn: () => wingsApi.get(slug),
  });

  const overview = useQuery({
    queryKey: ['wing-overview', slug],
    queryFn: () => wingsApi.overview(slug),
  });

  const events = useQuery({
    queryKey: ['wing-events', slug],
    queryFn: () => eventsApi.list({ wing: wing?._id }),
    enabled: !!wing?._id,
  });

  const members = useQuery({
    queryKey: ['wing-members', slug],
    queryFn: () => wingsApi.members(slug),
  });

  const wingResources = useQuery({
    queryKey: ['wing-resources', wing?._id],
    queryFn: () => resourcesApi.list({ wing: wing?._id, limit: 100 }),
    enabled: !!wing?._id,
  });

  const wingProblems = useQuery({
    queryKey: ['wing-problems', wing?._id],
    queryFn: () => problemsApi.list({ wing: wing?._id, limit: 100 }),
    enabled: !!wing?._id,
  });

  const wingProjects = useQuery({
    queryKey: ['wing-projects', wing?._id],
    queryFn: () => projectsApi.list({ wing: wing?._id, kind: 'task', limit: 100 }),
    enabled: !!wing?._id,
  });

  const joinMutation = useMutation({
    mutationFn: () => wingsApi.join(slug),
    onSuccess: (data) => push({ type: 'success', message: data.message }),
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const isAdmin = user && ADMIN_ROLES.includes(user.role);

  const handleJoin = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/wings/${slug}` } } });
      return;
    }
    joinMutation.mutate();
  };

  if (isLoading) return <Spinner fullPage label="Loading wing..." />;
  if (isError) return <Alert type="error">Wing not found or failed to load.</Alert>;

  const enabledTabs = wing.enabledTabs || ['overview', 'events', 'members'];

  const tabs = [];
  if (enabledTabs.includes('overview')) {
    tabs.push({
      id: 'overview',
      label: 'Overview',
      content: (
        <OverviewTab overview={overview.data} />
      ),
    });
  }
  if (enabledTabs.includes('events')) {
    tabs.push({
      id: 'events',
      label: 'Events',
      content: (
        <EventList events={events.data?.data || []} isLoading={events.isLoading} />
      ),
    });
  }
  if (enabledTabs.includes('members')) {
    tabs.push({
      id: 'members',
      label: 'Members',
      content: <MemberList members={members.data?.data || []} isLoading={members.isLoading} />,
    });
  }
  if (enabledTabs.includes('resources')) {
    tabs.push({
      id: 'resources',
      label: 'Resources',
      content: <ResourceList resources={wingResources.data?.data || []} isLoading={wingResources.isLoading} />,
    });
  }
  if (enabledTabs.includes('problems')) {
    tabs.push({
      id: 'problems',
      label: 'Problems',
      content: <ProblemList problems={wingProblems.data?.data || []} isLoading={wingProblems.isLoading} />,
    });
  }
  if (enabledTabs.includes('projects')) {
    tabs.push({
      id: 'projects',
      label: 'Projects',
      content: <ProjectList projects={wingProjects.data?.data || []} isLoading={wingProjects.isLoading} />,
    });
  }
  // Tabs built in later phases render a "coming soon" placeholder.
  for (const key of ['leaderboard', 'gallery']) {
    if (enabledTabs.includes(key)) {
      tabs.push({
        id: key,
        label: key[0].toUpperCase() + key.slice(1),
        content: <EmptyState title={`${key[0].toUpperCase() + key.slice(1)} coming soon`} description="This section ships in a later build phase." />,
      });
    }
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {wing.cover?.url ? (
          <img src={wing.cover.url} alt={wing.name} className="absolute inset-0 h-64 w-full object-cover opacity-30 dark:opacity-20" />
        ) : (
          <div className="absolute inset-0 h-64 w-full bg-gradient-to-br from-brand-500 to-brand-700 opacity-20" />
        )}
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-4">
              {wing.logo?.url ? (
                <img src={wing.logo.url} alt={wing.name} className="h-16 w-16 rounded-xl object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-brand-600 text-3xl font-bold text-white">
                  {wing.name[0]}
                </span>
              )}
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{wing.name}</h1>
                <p className="text-slate-600 dark:text-slate-300">{wing.tagline}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                  <Users className="h-4 w-4" /> {wing.memberCount} members
                </p>
              </div>
            </div>
            <Button onClick={handleJoin} loading={joinMutation.isPending}>
              <UserPlus className="h-4 w-4" /> Join wing
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* About + Leadership */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">About</h2>
            <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-300">{wing.description}</p>
          </Card>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Leadership</h2>
            <div className="mt-4 space-y-3">
              {wing.leadership?.length ? (
                wing.leadership.map((lead) => (
                  <div key={lead._id} className="flex items-center gap-3">
                    {lead.avatar?.url ? (
                      <img src={lead.avatar.url} alt={lead.name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                        {lead.name[0]}
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{lead.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Lead</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No leadership assigned yet.</p>
              )}
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mt-8">
          <Tabs tabs={tabs} defaultTab={enabledTabs[0]} />
        </div>

        {/* Manage panel (lead/co-lead/admin only) */}
        {isAdmin && <ManagePanel slug={slug} />}
      </div>
    </div>
  );
}

function OverviewTab({ overview }) {
  if (!overview) return <Spinner label="Loading overview..." />;
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div>
        <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Notices</h3>
        {overview.pinnedNotices?.length ? (
          <div className="space-y-2">
            {overview.pinnedNotices.map((n) => (
              <Card key={n._id} className="p-4">
                <p className="font-medium text-slate-900 dark:text-white">{n.title}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.body}</p>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="No notices" />
        )}
      </div>
      <div>
        <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Upcoming events</h3>
        {overview.upcomingEvents?.length ? (
          <div className="grid gap-3">
            {overview.upcomingEvents.map((e) => (
              <EventCard key={e._id} event={e} />
            ))}
          </div>
        ) : (
          <EmptyState title="No upcoming events" />
        )}
      </div>
    </div>
  );
}

function EventList({ events, isLoading }) {
  if (isLoading) return <Spinner label="Loading events..." />;
  if (!events?.length) return <EmptyState title="No events yet" />;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((e) => (
        <EventCard key={e._id} event={e} />
      ))}
    </div>
  );
}

function ResourceList({ resources, isLoading }) {
  if (isLoading) return <Spinner label="Loading resources..." />;
  if (!resources?.length) return <EmptyState title="No resources yet" description="Resources for this wing will appear here." />;
  const TYPE_ICONS = { video: '🎬', book: '📚', article: '📄', slide: '📊', cheatsheet: '📋' };
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {resources.map((r) => (
        <Card key={r._id} className="p-4">
          <div className="flex items-start justify-between">
            <span className="text-2xl">{TYPE_ICONS[r.type] || '📄'}</span>
            <span className="text-xs capitalize text-slate-500">{r.type} · {r.level}</span>
          </div>
          <p className="mt-2 font-medium text-slate-900 dark:text-white">{r.title}</p>
          {r.url && (
            <a href={r.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-brand-600 hover:underline">
              Open resource →
            </a>
          )}
        </Card>
      ))}
    </div>
  );
}

function ProblemList({ problems, isLoading }) {
  if (isLoading) return <Spinner label="Loading problems..." />;
  if (!problems?.length) return <EmptyState title="No problems yet" description="Problems for this wing will appear here." />;
  const DIFF = { easy: 'text-emerald-600', medium: 'text-amber-600', hard: 'text-red-600' };
  return (
    <div className="space-y-2">
      {problems.map((p) => (
        <Card key={p._id} className="flex items-center justify-between p-4">
          <div>
            <p className="font-medium text-slate-900 dark:text-white">{p.title}</p>
            <p className="text-xs text-slate-500">{p.platform}</p>
          </div>
          <span className={`text-xs font-semibold capitalize ${DIFF[p.difficulty] || ''}`}>{p.difficulty}</span>
        </Card>
      ))}
    </div>
  );
}

function ProjectList({ projects, isLoading, wing }) {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(null);
  const [submitting, setSubmitting] = useState(null);

  if (isLoading) return <Spinner label="Loading projects..." />;
  if (!projects?.length) return <EmptyState title="No projects yet" description="The wing lead will define projects here." />;

  return (
    <div className="space-y-3">
      {projects.map((p) => (
        <Card key={p._id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium text-slate-900 dark:text-white">{p.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                {expanded === p._id ? p.description : p.description?.slice(0, 120)}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {(p.techStack || []).slice(0, 5).map((t) => (
                  <span key={t} className="rounded bg-brand-50 px-2 py-0.5 text-xs text-brand-700 dark:bg-brand-900 dark:text-brand-300">{t}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Expanded: full details + SRS */}
          {expanded === p._id && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800">
              <p className="whitespace-pre-line text-slate-700 dark:text-slate-300">{p.description}</p>
              {p.srs?.url && (
                <a href={p.srs.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-medium text-brand-600 hover:underline">
                  📄 {p.srs.name || 'SRS Document'}
                </a>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              onClick={() => setExpanded(expanded === p._id ? null : p._id)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {expanded === p._id ? 'Less' : 'More'}
            </button>
            {user && (
              <button
                onClick={() => setSubmitting(p)}
                className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
              >
                Submit
              </button>
            )}
          </div>
        </Card>
      ))}

      {submitting && <ProjectSubmitModal task={submitting} onClose={() => setSubmitting(null)} />}
    </div>
  );
}

function MemberList({ members, isLoading }) {
  if (isLoading) return <Spinner label="Loading members..." />;
  if (!members?.length) return <EmptyState title="No members yet" />;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((m) => (
        <Card key={m._id} className="flex items-center gap-3 p-4">
          {m.avatar?.url ? (
            <img src={m.avatar.url} alt={m.name} className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
              {m.name?.[0]}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{m.name}</p>
            {m.skills?.length > 0 && (
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{m.skills.join(', ')}</p>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}

function ManagePanel({ slug }) {
  const qc = useQueryClient();
  const { push } = useToast();
  const [show, setShow] = useState(false);
  const requests = useQuery({
    queryKey: ['wing-requests', slug],
    queryFn: () => wingsApi.requests(slug),
    enabled: show,
  });

  const decide = useMutation({
    mutationFn: ({ userId, decision }) => wingsApi.decideJoin(slug, userId, decision),
    onSuccess: () => {
      qc.invalidateQueries(['wing-requests', slug]);
      qc.invalidateQueries(['wing-members', slug]);
      qc.invalidateQueries(['wing', slug]);
      push({ type: 'success', message: 'Join request updated' });
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  return (
    <div className="mt-8">
      <Button variant="secondary" onClick={() => setShow((s) => !s)}>
        <ShieldCheck className="h-4 w-4" /> {show ? 'Hide' : 'Manage'} wing
      </Button>

      {show && (
        <Card className="mt-4 p-5">
          <h3 className="mb-3 font-semibold text-slate-900 dark:text-white">Pending join requests</h3>
          {requests.isLoading && <Spinner label="Loading..." />}
          {requests.data?.length === 0 && <p className="text-sm text-slate-500">No pending requests.</p>}
          <div className="space-y-2">
            {requests.data?.map((r) => (
              <div key={r._id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{r.user?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{r.user?.email}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="primary" onClick={() => decide.mutate({ userId: r.user._id, decision: 'approve' })}>
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button variant="danger" onClick={() => decide.mutate({ userId: r.user._id, decision: 'reject' })}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
