import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Map as MapIcon } from 'lucide-react';
import { resourcesApi } from '../api/phase4.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Card from '../components/ui/Card.jsx';
import Tabs from '../components/ui/Tabs.jsx';

const TYPE_ICONS = { video: '🎬', book: '📚', article: '📄', slide: '📊', cheatsheet: '📋' };

export default function Resources() {
  const resources = useQuery({ queryKey: ['resources'], queryFn: () => resourcesApi.list() });
  const roadmaps = useQuery({ queryKey: ['roadmaps'], queryFn: () => resourcesApi.roadmaps() });

  const tabs = [
    {
      id: 'resources',
      label: 'Resources',
      content: (
        <>
          {resources.isLoading && <Spinner label="Loading..." />}
          {resources.data?.data?.length === 0 && <EmptyState title="No resources yet" />}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {resources.data?.data?.map((r) => (
              <Card key={r._id} className="p-4">
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{TYPE_ICONS[r.type] || '📄'}</span>
                  <span className="text-xs capitalize text-slate-500">{r.type} · {r.level}</span>
                </div>
                <p className="mt-2 font-medium text-slate-900 dark:text-white">{r.title}</p>
                {r.url && (
                  <a href={r.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
                    <ExternalLink className="h-3 w-3" /> Open
                  </a>
                )}
              </Card>
            ))}
          </div>
        </>
      ),
    },
    {
      id: 'roadmaps',
      label: 'Roadmaps',
      content: (
        <>
          {roadmaps.data?.length === 0 && <EmptyState title="No roadmaps yet" />}
          <div className="space-y-4">
            {roadmaps.data?.map((rm) => (
              <Card key={rm._id} className="p-5">
                <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                  <MapIcon className="h-5 w-5 text-brand-600" /> {rm.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{rm.description}</p>
                <ol className="mt-4 space-y-3">
                  {rm.steps?.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{step.title}</p>
                        {step.resources?.length > 0 && (
                          <p className="text-xs text-slate-500">{step.resources.length} resources</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
          </div>
        </>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">Learning Resources</h1>
      <Tabs tabs={tabs} />
    </div>
  );
}
