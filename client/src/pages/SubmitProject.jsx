import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { projectsApi } from '../api/phase4.js';
import { wingsApi } from '../api/wings.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

const EMPTY = { title: '', description: '', techStack: '', github: '', liveUrl: '', wing: '', team: '' };

/**
 * /projects/submit — member submits their completed project for review.
 * Goes to `pending`; a moderator/wing lead approves or rejects it.
 */
export default function SubmitProject() {
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);

  const wings = useQuery({ queryKey: ['wings'], queryFn: wingsApi.list });

  const submit = useMutation({
    mutationFn: (body) => projectsApi.submit(body),
    onSuccess: () => {
      push({ type: 'success', message: 'Project submitted for review!' });
      navigate('/projects');
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      push({ type: 'error', message: 'Title and description are required' });
      return;
    }
    submit.mutate({
      title: form.title,
      description: form.description,
      techStack: form.techStack.split(',').map((t) => t.trim()).filter(Boolean),
      github: form.github || undefined,
      liveUrl: form.liveUrl || undefined,
      wing: form.wing || undefined,
      teamMembers: form.team ? form.team.split(',').map((t) => ({ name: t.trim() })).filter((t) => t.name) : [],
    });
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="mb-2 text-3xl font-bold text-slate-900 dark:text-white">Submit your project</h1>
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
        Complete a project? Submit it here for review. Once approved, it appears on the showcase.
      </p>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Project title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Task Manager App" />
          <div>
            <label className="label">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="input"
              placeholder="What did you build? What problem does it solve?"
            />
          </div>
          <Input label="Tech stack (comma separated)" value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} placeholder="React, Node.js, MongoDB" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="GitHub URL" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} placeholder="https://github.com/..." />
            <Input label="Live URL" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://your-app.com" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Wing</label>
              <select value={form.wing} onChange={(e) => setForm({ ...form, wing: e.target.value })} className="input">
                <option value="">None / general</option>
                {wings.data?.map((w) => (
                  <option key={w._id} value={w._id}>{w.name}</option>
                ))}
              </select>
            </div>
            <Input label="Team members (comma separated)" value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} placeholder="Rahim, Karim" />
          </div>

          <div className="rounded-lg bg-brand-50 p-3 text-sm text-brand-700 dark:bg-brand-900 dark:text-brand-300">
            ℹ️ Your project goes to <b>pending</b> first. A moderator or wing lead will review and approve it.
          </div>

          <div className="flex gap-2">
            <Button type="submit" loading={submit.isPending}>Submit project</Button>
            <Button variant="ghost" type="button" onClick={() => navigate('/projects')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
