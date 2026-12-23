import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { eventsAdminApi } from '../api/admin.js';
import { wingsApi } from '../api/wings.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

const EMPTY = { title: '', type: 'workshop', description: '', start: '', end: '', venue: '', wing: '', capacity: 0, status: 'published' };

function toLocalInput(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export default function AdminEvents() {
  const { push } = useToast();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const { data: events, isLoading } = useQuery({ queryKey: ['admin-events'], queryFn: eventsAdminApi.list });
  const wings = useQuery({ queryKey: ['wings'], queryFn: wingsApi.list });

  const save = useMutation({
    mutationFn: ({ slug, body }) => (slug ? eventsAdminApi.update(slug, body) : eventsAdminApi.create(body)),
    onSuccess: () => {
      push({ type: 'success', message: editing ? 'Event updated' : 'Event created' });
      qc.invalidateQueries(['admin-events']);
      resetForm();
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const remove = useMutation({
    mutationFn: (slug) => eventsAdminApi.remove(slug),
    onSuccess: () => {
      push({ type: 'success', message: 'Event deleted' });
      qc.invalidateQueries(['admin-events']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const resetForm = () => {
    setForm(EMPTY);
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (e) => {
    setEditing(e);
    setForm({
      title: e.title || '',
      type: e.type || 'workshop',
      description: e.description || '',
      start: toLocalInput(e.start),
      end: toLocalInput(e.end),
      venue: e.venue || '',
      wing: e.wing?._id || e.wing || '',
      capacity: e.capacity || 0,
      status: e.status || 'published',
    });
    setShowForm(true);
  };

  const handleDelete = (e) => {
    if (window.confirm(`Delete event "${e.title}"?`)) remove.mutate(e.slug);
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!form.title.trim() || !form.start || !form.end) {
      push({ type: 'error', message: 'Title, start and end are required' });
      return;
    }
    save.mutate({
      slug: editing?.slug,
      body: { ...form, capacity: Number(form.capacity) || 0, wing: form.wing || undefined },
    });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Events</h1>
        <Button onClick={() => { setEditing(null); setForm(EMPTY); setShowForm((s) => !s); }}>
          <Plus className="h-4 w-4" /> Add event
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6 p-6">
          <h2 className="mb-4 font-semibold">{editing ? `Edit event: ${editing.title}` : 'Create new event'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Event title" />
              <div>
                <label className="label">Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input">
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="contest">Contest</option>
                  <option value="hackathon">Hackathon</option>
                  <option value="meetup">Meetup</option>
                </select>
              </div>
            </div>
            <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="About this event..." />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Start *" type="datetime-local" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
              <Input label="End *" type="datetime-local" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input label="Venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Lab 1" />
              <Input label="Capacity" type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
              <div>
                <label className="label">Wing</label>
                <select value={form.wing} onChange={(e) => setForm({ ...form, wing: e.target.value })} className="input">
                  <option value="">All / none</option>
                  {wings.data?.map((w) => (
                    <option key={w._id} value={w._id}>{w.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" loading={save.isPending}>{editing ? 'Update event' : 'Create event'}</Button>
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
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Start</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events?.map((e) => (
              <tr key={e._id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{e.title}</td>
                <td className="px-4 py-3 capitalize">{e.type}</td>
                <td className="px-4 py-3 capitalize">{e.status}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(e.start).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button onClick={() => startEdit(e)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(e)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900" aria-label="Delete">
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
