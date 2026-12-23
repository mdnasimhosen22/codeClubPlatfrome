import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { problemsAdminApi } from '../api/admin.js';
import { wingsApi } from '../api/wings.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

const EMPTY = { title: '', externalUrl: '', platform: 'Codeforces', difficulty: 'easy', tags: '', wing: '' };

export default function AdminProblems() {
  const { push } = useToast();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const { data: problems, isLoading } = useQuery({ queryKey: ['admin-problems'], queryFn: problemsAdminApi.list });
  const wings = useQuery({ queryKey: ['wings'], queryFn: wingsApi.list });

  const save = useMutation({
    mutationFn: ({ id, body }) => (id ? problemsAdminApi.update(id, body) : problemsAdminApi.create(body)),
    onSuccess: () => {
      push({ type: 'success', message: editing ? 'Problem updated' : 'Problem created' });
      qc.invalidateQueries(['admin-problems']);
      resetForm();
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const remove = useMutation({
    mutationFn: (id) => problemsAdminApi.remove(id),
    onSuccess: () => {
      push({ type: 'success', message: 'Problem deleted' });
      qc.invalidateQueries(['admin-problems']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const resetForm = () => {
    setForm(EMPTY);
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (p) => {
    setEditing(p);
    setForm({
      title: p.title || '',
      externalUrl: p.externalUrl || '',
      platform: p.platform || 'Codeforces',
      difficulty: p.difficulty || 'easy',
      tags: (p.tags || []).join(', '),
      wing: p.wing?._id || p.wing || '',
    });
    setShowForm(true);
  };

  const handleDelete = (p) => {
    if (window.confirm(`Delete problem "${p.title}"?`)) remove.mutate(p._id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.externalUrl.trim()) {
      push({ type: 'error', message: 'Title and URL are required' });
      return;
    }
    save.mutate({
      id: editing?._id,
      body: {
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        wing: form.wing || undefined,
      },
    });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Problems</h1>
        <Button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm((s) => !s); }}>
          <Plus className="h-4 w-4" /> Add problem
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6 p-6">
          <h2 className="mb-4 font-semibold">{editing ? `Edit problem: ${editing.title}` : 'Create new problem'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Two Sum" />
            <Input label="External URL *" value={form.externalUrl} onChange={(e) => setForm({ ...form, externalUrl: e.target.value })} placeholder="https://leetcode.com/problems/two-sum/" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Platform</label>
                <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className="input">
                  <option value="Codeforces">Codeforces</option>
                  <option value="LeetCode">LeetCode</option>
                  <option value="AtCoder">AtCoder</option>
                  <option value="CodeChef">CodeChef</option>
                </select>
              </div>
              <div>
                <label className="label">Difficulty</label>
                <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="input">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="label">Wing</label>
                <select value={form.wing} onChange={(e) => setForm({ ...form, wing: e.target.value })} className="input">
                  <option value="">None</option>
                  {wings.data?.map((w) => (
                    <option key={w._id} value={w._id}>{w.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="arrays, dp, graph" />
            <div className="flex gap-2">
              <Button type="submit" loading={save.isPending}>{editing ? 'Update problem' : 'Create problem'}</Button>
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
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Platform</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {problems?.map((p) => (
              <tr key={p._id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{p.title}</td>
                <td className="px-4 py-3">{p.platform}</td>
                <td className="px-4 py-3 capitalize">{p.difficulty}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(p)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(p)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900" aria-label="Delete">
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
