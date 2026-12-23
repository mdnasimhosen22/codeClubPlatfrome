import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { authApi } from '../api/auth.js';
import { errorMessage } from '../api/client.js';
import { ROLE_LABELS, USER_STATUS_LABELS } from '../utils/constants.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Alert from '../components/ui/Alert.jsx';

/**
 * Basic profile page: shows account info and a change-password form.
 * Editable profile fields are expanded in a later phase.
 */
export default function Profile() {
  const { user } = useAuth();
  const { push } = useToast();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      await authApi.changePassword(current, password);
      setCurrent('');
      setPassword('');
      push({ type: 'success', message: 'Password changed successfully' });
    } catch (err) {
      setMsg(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card className="p-6">
        <div className="flex items-center gap-4">
          {user.avatar?.url ? (
            <img src={user.avatar.url} alt={user.name} className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
              {user.name?.[0]?.toUpperCase()}
            </span>
          )}
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                {ROLE_LABELS[user.role] || user.role}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {USER_STATUS_LABELS[user.status] || user.status}
              </span>
            </div>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Student ID</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{user.studentId || '—'}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Batch</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{user.batch || '—'}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Total points</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{user.totalPoints ?? 0}</dd>
          </div>
        </dl>
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Change password</h2>
        {msg && <Alert type="error" className="mt-3">{msg}</Alert>}
        <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
          <Input
            label="Current password"
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
          />
          <Input
            label="New password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <Button type="submit" loading={busy}>Update password</Button>
        </form>
      </Card>
    </div>
  );
}
