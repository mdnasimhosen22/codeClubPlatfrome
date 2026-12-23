import { useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, FileText, Link as LinkIcon } from 'lucide-react';
import { projectsApi } from '../api/phase4.js';
import { wingsApi } from '../api/wings.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';

const EMPTY = { title: '', description: '', techStack: '', github: '', liveUrl: '', wing: '', srsUrl: '', srsName: '' };

/**
 * Modal for a leader/admin to define a project task, including an SRS document
 * (upload a file OR paste a link).
 */
export default function ProjectFormModal({ onClose }) {
  const { push } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [srsFile, setSrsFile] = useState(null); // { name, url(base64) }
  const fileRef = useRef();

  const wings = useQuery({ queryKey: ['wings'], queryFn: wingsApi.list });

  const create = useMutation({
    mutationFn: (body) => projectsApi.submit(body),
    onSuccess: () => {
      push({ type: 'success', message: 'Project task created' });
      qc.invalidateQueries(['projects']);
      qc.invalidateQueries(['admin-projects']);
      qc.invalidateQueries(['wing-projects']);
      onClose();
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const handleSrsFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSrsFile({ name: file.name, url: reader.result });
    reader.readAsDataURL(file);
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      push({ type: 'error', message: 'Title and description are required' });
      return;
    }
    // SRS: uploaded file takes priority, else pasted link.
    const srs = srsFile?.url
      ? { url: srsFile.url, name: srsFile.name }
      : form.srsUrl
        ? { url: form.srsUrl, name: form.srsName || 'SRS Document' }
        : null;

    create.mutate({
      title: form.title,
      description: form.description,
      techStack: form.techStack.split(',').map((t) => t.trim()).filter(Boolean),
      github: form.github || undefined,
      liveUrl: form.liveUrl || undefined,
      wing: form.wing || undefined,
      kind: 'task',
      status: 'approved',
      srs,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-elevated dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Define a project</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Project title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Build a Task Manager" />
          <div>
            <label className="label">Project details / requirements *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="input"
              placeholder="What should members build? Features, requirements, deadline..."
            />
          </div>
          <Input label="Tech stack (comma separated)" value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} placeholder="React, Node.js, MongoDB" />
          <div>
            <label className="label">Wing</label>
            <select value={form.wing} onChange={(e) => setForm({ ...form, wing: e.target.value })} className="input">
              <option value="">None / general</option>
              {wings.data?.map((w) => (
                <option key={w._id} value={w._id}>{w.name}</option>
              ))}
            </select>
          </div>

          {/* SRS upload (file + link) */}
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              <FileText className="h-4 w-4 text-brand-600" /> SRS Document (optional)
            </p>
            {srsFile?.name ? (
              <div className="mb-2 flex items-center gap-2 rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                <FileText className="h-4 w-4" /> {srsFile.name} ✓ uploaded
              </div>
            ) : (
              <label className="btn-secondary mb-2 cursor-pointer">
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={handleSrsFile} />
                Upload SRS file
              </label>
            )}
            <div className="flex items-center gap-2">
              <LinkIcon className="h-4 w-4 text-slate-400" />
              <Input
                label=""
                value={form.srsUrl}
                onChange={(e) => setForm({ ...form, srsUrl: e.target.value })}
                placeholder="…or paste Google Drive / docs link"
                className="flex-1"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" loading={create.isPending} className="flex-1">Create project</Button>
            <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
