import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Check, X, Star, FileText, Pencil, Trash2 } from 'lucide-react';
import { projectsApi } from '../api/phase4.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import ProjectFormModal from '../components/ProjectFormModal.jsx';

export default function AdminProjects() {
  const { push } = useToast();
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [kindFilter, setKindFilter] = useState('task');
  const [expanded, setExpanded] = useState(null);
  const [editing, setEditing] = useState(null);

  const { data: projects, isLoading } = useQuery({
    queryKey: ['admin-projects', kindFilter],
    queryFn: () => projectsApi.list({ kind: kindFilter, limit: 100 }),
  });

  const submissions = useQuery({
    queryKey: ['task-submissions', expanded],
    queryFn: () => projectsApi.submissions(expanded),
    enabled: !!expanded,
  });

  const setStatus = useMutation({
    mutationFn: ({ slug, status, featured }) => projectsApi.setStatus(slug, { status, featured }),
    onSuccess: () => {
      push({ type: 'success', message: 'Status updated' });
      qc.invalidateQueries(['admin-projects']);
      qc.invalidateQueries(['task-submissions']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const remove = useMutation({
    mutationFn: (slug) => projectsApi.remove(slug),
    onSuccess: () => {
      push({ type: 'success', message: 'Project deleted' });
      qc.invalidateQueries(['admin-projects']);
      qc.invalidateQueries(['projects']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  const handleDelete = (p) => {
    if (window.confirm(`Delete project "${p.title}"?`)) remove.mutate(p.slug);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" /> Define project
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { key: 'task', label: 'Project tasks' },
          { key: 'submission', label: 'Submissions' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setKindFilter(t.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              kindFilter === t.key ? 'bg-brand-600 text-white' : 'border border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading && <Spinner label="Loading..." />}

      <div className="space-y-3">
        {projects?.data?.map((p) => (
          <div key={p._id}>
            <Card className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-slate-900 dark:text-white">{p.title}</p>
                    {p.srs?.url && <FileText className="h-4 w-4 shrink-0 text-brand-500" />}
                    {p.featured && <Star className="h-4 w-4 shrink-0 text-amber-500" />}
                  </div>
                  <p className="truncate text-sm text-slate-500">
                    {p.wing?.name || 'General'} · {kindFilter === 'submission' ? (p.submittedBy?.name || 'Member') : (p.createdBy?.name || '')}
                  </p>
                </div>

                {kindFilter === 'task' ? (
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setExpanded(expanded === p._id ? null : p._id)}>
                      Submissions
                    </Button>
                    <Button variant="ghost" onClick={() => setStatus.mutate({ slug: p.slug, status: 'approved', featured: !p.featured })}>
                      <Star className={`h-4 w-4 ${p.featured ? 'text-amber-500' : ''}`} />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    {p.status === 'pending' ? (
                      <>
                        <Button onClick={() => setStatus.mutate({ slug: p.slug, status: 'approved' })}>
                          <Check className="h-4 w-4" /> Approve
                        </Button>
                        <Button variant="danger" onClick={() => setStatus.mutate({ slug: p.slug, status: 'rejected' })}>
                          <X className="h-4 w-4" /> Reject
                        </Button>
                      </>
                    ) : (
                      <span className={`rounded px-2 py-0.5 text-xs font-semibold ${
                        p.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                      }`}>
                        {p.status}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Task expanded: show its submissions */}
              {kindFilter === 'task' && expanded === p._id && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                  {p.srs?.url && (
                    <a href={p.srs.url} target="_blank" rel="noreferrer" className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">
                      📄 {p.srs.name || 'SRS Document'}
                    </a>
                  )}
                  <p className="text-xs font-semibold uppercase text-slate-400">Submissions</p>
                  {submissions.data?.length === 0 && <p className="mt-1 text-sm text-slate-500">No submissions yet.</p>}
                  {submissions.data?.map((s) => (
                    <div key={s._id} className="mt-2 flex items-center justify-between rounded border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{s.submittedBy?.name || 'Member'}</p>
                        <div className="flex gap-2 text-xs">
                          {s.liveUrl && <a href={s.liveUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">Live</a>}
                          {s.github && <a href={s.github} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">GitHub</a>}
                        </div>
                      </div>
                      {s.status === 'pending' ? (
                        <div className="flex gap-1">
                          <button onClick={() => setStatus.mutate({ slug: s.slug, status: 'approved' })} className="rounded p-1 text-emerald-600 hover:bg-emerald-50"><Check className="h-4 w-4" /></button>
                          <button onClick={() => setStatus.mutate({ slug: s.slug, status: 'rejected' })} className="rounded p-1 text-red-600 hover:bg-red-50"><X className="h-4 w-4" /></button>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold capitalize text-slate-500">{s.status}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        ))}
      </div>

      {showCreate && <ProjectFormModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
