import { Link, Outlet } from 'react-router-dom';

/**
 * Auth layout: centred card on a subtle gradient, for login/register/etc.
 */
export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-100 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 font-mono text-sm text-white">
            {'</>'}
          </span>
          CodeClub
        </Link>
        <Outlet />
      </div>
    </div>
  );
}
