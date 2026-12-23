import { Link } from 'react-router-dom';

/**
 * Site footer with links and club info.
 */
export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-mono text-sm text-white">
                {'</>'}
              </span>
              CodeClub
            </Link>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              The official programming club of the Computer Department.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link to="/wings" className="hover:text-brand-600">Wings</Link></li>
              <li><Link to="/events" className="hover:text-brand-600">Events</Link></li>
              <li><Link to="/problems" className="hover:text-brand-600">Problems</Link></li>
              <li><Link to="/leaderboard" className="hover:text-brand-600">Leaderboard</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Community</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link to="/blog" className="hover:text-brand-600">Blog</Link></li>
              <li><Link to="/projects" className="hover:text-brand-600">Projects</Link></li>
              <li><Link to="/gallery" className="hover:text-brand-600">Gallery</Link></li>
              <li><Link to="/committee" className="hover:text-brand-600">Committee</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">About</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li><Link to="/about" className="hover:text-brand-600">About us</Link></li>
              <li><Link to="/contact" className="hover:text-brand-600">Contact</Link></li>
              <li><Link to="/faq" className="hover:text-brand-600">FAQ</Link></li>
              <li><Link to="/verify" className="hover:text-brand-600">Verify certificate</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
          © {new Date().getFullYear()} CodeClub Platform. Built by the Computer Department Programming Club.
        </div>
      </div>
    </footer>
  );
}
