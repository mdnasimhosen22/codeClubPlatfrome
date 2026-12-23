import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { usersApi } from '../api/admin.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import { ROLE_LABELS, USER_STATUS_LABELS } from '../utils/constants.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

export default function AdminUsers() {
  const { push } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['users', search, status],
    queryFn: () => usersApi.list({ q: search || undefined, status: status || undefined, limit: 50 }),
  });

  const update = useMutation({
    mutationFn: ({ id, body }) => usersApi.update(id, body),
    onSuccess: () => {
      push({ type: 'success', message: 'Member updated' });
      qc.invalidateQueries(['users']);
      setEditing(null);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const remove = useMutation({
    mutationFn: (id) => usersApi.remove(id),
    onSuccess: () => {
      push({ type: 'success', message: 'Member deleted' });
      qc.invalidateQueries(['users']);
      qc.invalidateQueries(['admin-stats']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const changeRole = useMutation({
    mutationFn: ({ id, role }) => usersApi.changeRole(id, role),
    onSuccess: () => {
      push({ type: 'success', message: 'Role updated' });
      qc.invalidateQueries(['users']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const handleDelete = (u) => {
    if (window.confirm(`Delete member "${u.name}"?`)) remove.mutate(u.id);
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Members</h1>

      <div className="mb-4 flex flex-wrap gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name/email/ID..." className="input w-64" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto">
          <option value="">All status</option>
          <option value="active">Active</option>
          <option value="pending_approval">Pending Approval</option>
          <option value="pending_verification">Pending Verification</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {editing && (
        <Card className="mb-4 p-5">
          <h2 className="mb-3 font-semibold text-slate-900 dark:text-white">Edit member: {editing.name}</h2>
          <EditForm
            user={editing}
            onCancel={() => setEditing(null)}
            onSave={(body) => update.mutate({ id: editing.id, body })}
            saving={update.isPending}
          />
        </Card>
      )}

      {isLoading && <Spinner label="Loading..." />}

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500 dark:border-slate-700">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Points</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.data?.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{u.name}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="text-xs">{USER_STATUS_LABELS[u.status] || u.status}</span>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole.mutate({ id: u.id, role: e.target.value })}
                    className="input w-auto py-1 text-xs"
                    disabled={u.role === 'superadmin'}
                  >
                    {Object.entries(ROLE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 font-medium text-brand-600">{u.totalPoints}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(u)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(u)}
                      disabled={u.role === 'superadmin'}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 dark:hover:bg-red-900"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function EditForm({ user, onCancel, onSave, saving }) {
  const [form, setForm] = useState({
    name: user.name || '',
    batch: user.batch || '',
    session: user.session || '',
    phone: user.phone || '',
    status: user.status || 'active',
    role: user.role || 'member',
  });

  return (
    <div className="space-y-4">
      {/* Identity fields: read-only (not admin-editable) */}
      <div className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <p className="text-slate-600 dark:text-slate-300">
            <span className="text-slate-400">Email (read-only): </span>
            <span className="font-medium">{user.email}</span>
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            <span className="text-slate-400">Student ID (read-only): </span>
            <span className="font-medium">{user.studentId}</span>
          </p>
        </div>
        <p className="mt-1 text-xs text-slate-400">Email & Student ID are login identity — not editable by admin.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Batch" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} />
        <Input label="Session" value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input">
            <option value="active">Active</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="pending_verification">Pending Verification</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <div>
          <label className="label">Role</label>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input">
            {Object.entries(ROLE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex gap-2">
        <Button onClick={() => onSave(form)} loading={saving}>Save</Button>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
