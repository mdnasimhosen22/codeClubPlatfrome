import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Github, ExternalLink, Plus, Star, Heart, Users } from 'lucide-react';
import { projectsApi } from '../api/phase4.js';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Card from '../components/ui/Card.jsx';
import ProjectFormModal from '../components/ProjectFormModal.jsx';

export default function Projects() {
  const { user } = useAuth();
  const [showSubmit, setShowSubmit] = useState(false);

  const { data, isLoading, isError } = useQuery({ queryKey: ['projects'], queryFn: () => projectsApi.list({ limit: 100 }) });

  const projects = data?.data || [];
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-50 to-white dark:from-slate-900 dark:to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Project <span className="text-brand-600">Showcase</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Explore what our members are building. Ship a project, get it reviewed, and earn points for your work.
          </p>
          {user && (
            <button onClick={() => setShowSubmit(true)} className="btn-primary mt-8 px-6 py-3 text-base">
              <Plus className="h-5 w-5" /> Submit your project
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {isLoading && <Spinner fullPage label="Loading projects..." />}
        {isError && <Alert type="error">Failed to load projects.</Alert>}

        {projects.length === 0 && !isLoading && (
          <EmptyState
            title="No projects yet"
            description="Be the first to showcase a project!"
            action={user && <button onClick={() => setShowSubmit(true)} className="btn-primary">Submit your project</button>}
          />
        )}

        {/* Featured */}
        {featured.length > 0 && (
          <section className="mb-12">
            <h2 className="mb-5 flex items-center gap-2 text-xl font-semibold text-slate-900 dark:text-white">
              <Star className="h-5 w-5 text-amber-500" /> Featured projects
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {featured.map((p) => (
                <ProjectCard key={p._id} project={p} featured />
              ))}
            </div>
          </section>
        )}

        {/* All projects */}
        {rest.length > 0 && (
          <section>
            {featured.length > 0 && (
              <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-white">All projects</h2>
            )}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <ProjectCard key={p._id} project={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {showSubmit && <ProjectFormModal onClose={() => setShowSubmit(false)} />}
    </div>
  );
}

function ProjectCard({ project, featured = false }) {
  return (
    <Card hover={!featured} className={`overflow-hidden ${featured ? 'ring-2 ring-amber-300 dark:ring-amber-600' : ''}`}>
      {project.screenshots?.[0]?.url ? (
        <img src={project.screenshots[0].url} alt={project.title} className="h-44 w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700">
          <span className="text-4xl text-white/80">{project.title?.[0]?.toUpperCase()}</span>
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900 dark:text-white">{project.title}</h3>
          {project.featured && <Star className="h-4 w-4 shrink-0 text-amber-500" />}
        </div>

        <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{project.description}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(project.techStack || []).slice(0, 5).map((t) => (
            <span key={t} className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-300">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm dark:border-slate-800">
          <div className="flex items-center gap-3 text-slate-500">
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-300">
                <Github className="h-4 w-4" /> Code
              </a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-brand-600 hover:underline">
                <ExternalLink className="h-4 w-4" /> Live
              </a>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            {project.likes?.length > 0 && (
              <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" /> {project.likes.length}</span>
            )}
            {project.teamMembers?.length > 0 && (
              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {project.teamMembers.length}</span>
            )}
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
          <span>{project.createdBy?.name}</span>
          {project.wing?.name && (
            <>
              <span>·</span>
              <span>{project.wing.name}</span>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
