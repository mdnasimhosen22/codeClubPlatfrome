import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { wingsAdminApi, usersApi } from '../api/admin.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import ImageUpload from '../components/ui/ImageUpload.jsx';

const EMPTY = { name: '', tagline: '', description: '', cover: null, logo: null, leadId: '' };

export default function AdminWings() {
  const { push } = useToast();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const { data: wings, isLoading } = useQuery({ queryKey: ['admin-wings'], queryFn: wingsAdminApi.list });
  const users = useQuery({ queryKey: ['users-for-lead'], queryFn: () => usersApi.list({ limit: 100 }) });

  const save = useMutation({
    mutationFn: ({ slug, body }) => (slug ? wingsAdminApi.update(slug, body) : wingsAdminApi.create(body)),
    onSuccess: () => {
      push({ type: 'success', message: editing ? 'Wing updated' : 'Wing created' });
      qc.invalidateQueries(['admin-wings']);
      qc.invalidateQueries(['wings']);
      resetForm();
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const remove = useMutation({
    mutationFn: (slug) => wingsAdminApi.remove(slug),
    onSuccess: () => {
      push({ type: 'success', message: 'Wing deleted' });
      qc.invalidateQueries(['admin-wings']);
      qc.invalidateQueries(['wings']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const resetForm = () => {
    setForm(EMPTY);
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (w) => {
    setEditing(w);
    setForm({
      name: w.name || '',
      tagline: w.tagline || '',
      description: w.description || '',
      cover: w.cover || null,
      logo: w.logo || null,
      leadId: w.leadId || '',
    });
    setShowForm(true);
  };

  const handleDelete = (w) => {
    if (window.confirm(`Delete wing "${w.name}"?`)) remove.mutate(w.slug);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = { ...form };
    if (!payload.cover?.url) delete payload.cover;
    if (!payload.logo?.url) delete payload.logo;
    if (!payload.leadId) payload.leadId = null;
    save.mutate({ slug: editing?.slug, body: payload });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Wings</h1>
        <Button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm((s) => !s); }}>
          <Plus className="h-4 w-4" /> Add wing
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6 p-6">
          <h2 className="mb-4 font-semibold">{editing ? `Edit wing: ${editing.name}` : 'Create new wing'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Data Science" />
              <Input label="Tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Short tagline" />
            </div>
            <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What this wing does..." />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ImageUpload label="Cover image (background)" value={form.cover} onChange={(cover) => setForm({ ...form, cover })} />
              <ImageUpload label="Logo" value={form.logo} onChange={(logo) => setForm({ ...form, logo })} />
            </div>
            <div>
              <label className="label">Wing Lead (leader)</label>
              <select value={form.leadId} onChange={(e) => setForm({ ...form, leadId: e.target.value })} className="input">
                <option value="">No lead assigned</option>
                {users.data?.data?.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">Ei user wing er leader hobe — join request approve korte parbe ar wing manage korte parbe.</p>
            </div>
            <div className="flex gap-2">
              <Button type="submit" loading={save.isPending} disabled={!form.name.trim()}>{editing ? 'Update wing' : 'Create wing'}</Button>
              <Button variant="ghost" type="button" onClick={resetForm}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading && <Spinner label="Loading..." />}

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500 dark:border-slate-700">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {wings?.map((w) => (
              <tr key={w._id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {w.logo?.url && <img src={w.logo.url} alt="" className="h-7 w-7 rounded object-cover" />}
                    <span className="font-medium text-slate-900 dark:text-white">{w.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{w.slug}</td>
                <td className="px-4 py-3">{w.memberCount ?? 0}</td>
                <td className="px-4 py-3">{w.isActive ? '✅' : '⛔'}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(w)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(w)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900" aria-label="Delete">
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
