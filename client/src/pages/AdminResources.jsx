import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { resourcesApi } from '../api/phase4.js';
import { wingsApi } from '../api/wings.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

const EMPTY = { title: '', type: 'video', url: '', wing: '', level: 'beginner', tags: '' };
const TYPE_ICONS = { video: '🎬', book: '📚', article: '📄', slide: '📊', cheatsheet: '📋' };

export default function AdminResources() {
  const { push } = useToast();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // resource being edited (or null for create)
  const [form, setForm] = useState(EMPTY);

  const { data: resources, isLoading } = useQuery({ queryKey: ['admin-resources'], queryFn: () => resourcesApi.list({ limit: 100 }) });
  const wings = useQuery({ queryKey: ['wings'], queryFn: wingsApi.list });

  const save = useMutation({
    mutationFn: ({ id, body }) => (id ? resourcesApi.update(id, body) : resourcesApi.create(body)),
    onSuccess: () => {
      push({ type: 'success', message: editing ? 'Resource updated' : 'Resource added' });
      qc.invalidateQueries(['admin-resources']);
      resetForm();
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const remove = useMutation({
    mutationFn: (id) => resourcesApi.remove(id),
    onSuccess: () => {
      push({ type: 'success', message: 'Resource deleted' });
      qc.invalidateQueries(['admin-resources']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const resetForm = () => {
    setForm(EMPTY);
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (r) => {
    setEditing(r);
    setForm({
      title: r.title || '',
      type: r.type || 'video',
      url: r.url || '',
      wing: r.wing?._id || r.wing || '',
      level: r.level || 'beginner',
      tags: (r.tags || []).join(', '),
    });
    setShowForm(true);
  };

  const handleDelete = (r) => {
    if (window.confirm(`Delete "${r.title}"?`)) remove.mutate(r._id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) {
      push({ type: 'error', message: 'Title and URL are required' });
      return;
    }
    const body = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      wing: form.wing || undefined,
    };
    save.mutate({ id: editing?._id, body });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Learning Resources</h1>
        <Button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm((s) => !s); }}>
          <Plus className="h-4 w-4" /> Add course / video
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6 p-6">
          <h2 className="mb-4 font-semibold">{editing ? 'Edit resource' : 'Add new resource'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. React Crash Course" />
            <Input label="URL * (video/link)" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://youtube.com/... or article link" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input">
                  <option value="video">🎬 Video</option>
                  <option value="book">📚 Book</option>
                  <option value="article">📄 Article</option>
                  <option value="slide">📊 Slide</option>
                  <option value="cheatsheet">📋 Cheatsheet</option>
                </select>
              </div>
              <div>
                <label className="label">Level</label>
                <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="input">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="label">Wing</label>
                <select value={form.wing} onChange={(e) => setForm({ ...form, wing: e.target.value })} className="input">
                  <option value="">General</option>
                  {wings.data?.map((w) => (
                    <option key={w._id} value={w._id}>{w.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="react, frontend" />
            <div className="flex gap-2">
              <Button type="submit" loading={save.isPending}>{editing ? 'Update' : 'Add resource'}</Button>
              <Button variant="ghost" type="button" onClick={resetForm}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading && <Spinner label="Loading..." />}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {resources?.data?.map((r) => (
          <Card key={r._id} className="p-4">
            <div className="flex items-start justify-between">
              <span className="text-2xl">{TYPE_ICONS[r.type] || '📄'}</span>
              <div className="flex gap-1">
                <button onClick={() => startEdit(r)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(r)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900" aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 font-medium text-slate-900 dark:text-white">{r.title}</p>
            <p className="text-xs capitalize text-slate-500">{r.type} · {r.level}{r.wing?.name ? ` · ${r.wing.name}` : ''}</p>
            {r.url && (
              <a href={r.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
                <ExternalLink className="h-3 w-3" /> Open
              </a>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
