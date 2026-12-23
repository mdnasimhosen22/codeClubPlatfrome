import { useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogOut, User as UserIcon, Shield } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { ADMIN_ROLES, ROLE_LABELS } from '../utils/constants.js';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/wings', label: 'Wings' },
  { to: '/events', label: 'Events' },
  { to: '/problems', label: 'Problems' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

/**
 * Top navigation bar with mobile menu, dark-mode toggle and auth actions.
 */
export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const isAdmin = user && ADMIN_ROLES.includes(user.role);

  useEffect(() => {
    setOpen(false);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkCls = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-mono text-sm text-white">
            {'</>'}
          </span>
          <span>CodeClub</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={navLinkCls} end={l.to === '/'}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {isAdmin && (
                <Link to="/admin" className="btn-secondary">
                  <Shield className="h-4 w-4" /> Admin
                </Link>
              )}
              <Link to="/profile" className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                {user.avatar?.url ? (
                  <img src={user.avatar.url} alt={user.name} className="h-7 w-7 rounded-full object-cover" />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{user.name}</span>
              </Link>
              <button onClick={handleLogout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" aria-label="Log out">
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn-secondary">
                Log in
              </Link>
              <Link to="/register" className="btn-primary">
                Join now
              </Link>
            </div>
          )}

          <button
            onClick={() => setOpen((o) => !o)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-slate-200 px-4 py-3 md:hidden dark:border-slate-800">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={navLinkCls} end={l.to === '/'} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <Link to="/admin" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300" onClick={() => setOpen(false)}>
                Admin
              </Link>
            )}
            {user ? (
              <>
                <Link to="/profile" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300" onClick={() => setOpen(false)}>
                  Profile ({ROLE_LABELS[user.role]})
                </Link>
                <button onClick={handleLogout} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 dark:text-red-400">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300" onClick={() => setOpen(false)}>
                  Log in
                </Link>
                <Link to="/register" className="rounded-lg px-3 py-2 text-sm font-medium text-brand-600 dark:text-brand-400" onClick={() => setOpen(false)}>
                  Join now
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
