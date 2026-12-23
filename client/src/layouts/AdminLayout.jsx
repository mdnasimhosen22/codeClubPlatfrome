import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, Activity, Settings, Layers, CalendarDays, Code2, BookOpen, FolderGit2, Image } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABELS } from '../utils/constants.js';

/**
 * Admin area layout: sidebar + content. Protected by role at the route level.
 */
const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Members', icon: Users },
  { to: '/admin/wings', label: 'Wings', icon: Layers },
  { to: '/admin/events', label: 'Events', icon: CalendarDays },
  { to: '/admin/problems', label: 'Problems', icon: Code2 },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/resources', label: 'Resources', icon: BookOpen },
  { to: '/admin/gallery', label: 'Gallery', icon: Image },
  { to: '/admin/activity', label: 'Activity Log', icon: Activity },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl gap-6 px-4 py-6 sm:px-6">
      <aside className="hidden w-56 shrink-0 md:block">
        <div className="sticky top-20 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="px-3 pb-2 text-xs font-semibold uppercase text-slate-400">
            {ROLE_LABELS[user?.role]}
          </p>
          <nav className="space-y-1">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <l.icon className="h-4 w-4" /> {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
