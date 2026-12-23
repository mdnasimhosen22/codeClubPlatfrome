import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { projectsApi } from '../api/phase4.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';

/**
 * Member submits their completed work for a specific project task.
 * Collects live URL, GitHub link and a description.
 */
export default function ProjectSubmitModal({ task, onClose }) {
  const { push } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState({ liveUrl: '', github: '', description: '' });

  const submit = useMutation({
    mutationFn: (body) => projectsApi.submit(body),
    onSuccess: () => {
      push({ type: 'success', message: 'Project submitted for review!' });
      qc.invalidateQueries(['projects']);
      qc.invalidateQueries(['admin-projects']);
      qc.invalidateQueries(['wing-projects']);
      onClose();
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.liveUrl.trim() && !form.github.trim() && !form.description.trim()) {
      push({ type: 'error', message: 'Add at least a live URL, GitHub link or description' });
      return;
    }
    submit.mutate({
      title: `${task.title} — Submission`,
      description: form.description || `Submission for "${task.title}"`,
      liveUrl: form.liveUrl || undefined,
      github: form.github || undefined,
      wing: task.wing?._id || task.wing || undefined,
      kind: 'submission',
      taskRef: task._id,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-elevated dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Submit project</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
          Submitting for: <span className="font-medium text-slate-700 dark:text-slate-200">{task.title}</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Live URL *" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://your-app.com" />
          <Input label="GitHub URL" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} placeholder="https://github.com/you/repo" />
          <div>
            <label className="label">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="input"
              placeholder="What did you build? What features work?"
            />
          </div>

          <div className="rounded-lg bg-brand-50 p-3 text-sm text-brand-700 dark:bg-brand-900 dark:text-brand-300">
            ℹ️ Your submission goes to the wing lead for review.
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" loading={submit.isPending} className="flex-1">Submit</Button>
            <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
