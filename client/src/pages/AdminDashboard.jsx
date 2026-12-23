import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, UserCheck, CalendarDays, Trophy, Check, X } from 'lucide-react';
import { adminApi, usersApi } from '../api/admin.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function AdminDashboard() {
  const { push } = useToast();
  const qc = useQueryClient();

  const stats = useQuery({ queryKey: ['admin-stats'], queryFn: adminApi.stats });
  const pending = useQuery({ queryKey: ['pending-users'], queryFn: () => usersApi.list({ status: 'pending', limit: 20 }) });

  const approve = useMutation({
    mutationFn: (id) => usersApi.approve(id),
    onSuccess: () => {
      push({ type: 'success', message: 'Member approved' });
      qc.invalidateQueries(['pending-users']);
      qc.invalidateQueries(['admin-stats']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const reject = useMutation({
    mutationFn: (id) => usersApi.reject(id),
    onSuccess: () => {
      push({ type: 'success', message: 'Member rejected' });
      qc.invalidateQueries(['pending-users']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  if (stats.isLoading) return <Spinner fullPage label="Loading dashboard..." />;
  if (stats.isError) return <Alert type="error">Failed to load dashboard.</Alert>;

  const s = stats.data;

  const cards = [
    { label: 'Members', value: s.members, icon: Users, color: 'text-brand-600' },
    { label: 'Pending approvals', value: s.pendingApprovals, icon: UserCheck, color: 'text-amber-500' },
    { label: 'Upcoming events', value: s.upcomingEvents, icon: CalendarDays, color: 'text-emerald-500' },
    { label: 'Active contests', value: s.activeContests, icon: Trophy, color: 'text-purple-500' },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <c.icon className={`h-6 w-6 ${c.color}`} />
            <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{c.label}</p>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Member growth</h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={s.memberGrowth}>
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#3563ff" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Members per wing</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={s.membersPerWing}>
              <XAxis dataKey="wing" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#3563ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top solvers */}
        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Most active solvers</h2>
          {s.topSolvers?.length ? (
            <ul className="space-y-2">
              {s.topSolvers.map((t, i) => (
                <li key={t._id} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <span className="font-mono text-slate-400">#{i + 1}</span> {t.name}
                  </span>
                  <span className="font-medium text-brand-600">{t.solved} solved</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No solves yet.</p>
          )}
          <p className="mt-4 text-sm text-slate-500">Attendance rate: <span className="font-bold">{s.attendanceRate}%</span></p>
        </Card>

        {/* Pending approvals */}
        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Pending approvals</h2>
          {pending.data?.data?.length === 0 && <p className="text-sm text-slate-500">No pending approvals.</p>}
          <div className="space-y-2">
            {pending.data?.data?.map((u) => (
              <div key={u.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => approve.mutate(u.id)}><Check className="h-4 w-4" /></Button>
                  <Button variant="danger" onClick={() => reject.mutate(u.id)}><X className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
