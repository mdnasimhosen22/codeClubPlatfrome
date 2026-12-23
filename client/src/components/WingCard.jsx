import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import Card from './ui/Card.jsx';

/**
 * Wing card shown on the /wings listing page.
 */
export default function WingCard({ wing }) {
  return (
    <Link to={`/wings/${wing.slug}`}>
      <Card hover className="h-full overflow-hidden">
        {wing.cover?.url ? (
          <img src={wing.cover.url} alt={wing.name} className="h-32 w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-32 w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 text-4xl font-bold text-white">
            {wing.name[0]}
          </div>
        )}
        <div className="p-5">
          <div className="flex items-center gap-3">
            {wing.logo?.url && (
              <img src={wing.logo.url} alt="" className="h-10 w-10 rounded-lg object-cover" loading="lazy" />
            )}
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">{wing.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{wing.tagline}</p>
            </div>
          </div>
          <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{wing.description}</p>
          <div className="mt-4 flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Users className="h-4 w-4" />
            {wing.memberCount ?? 0} members
          </div>
        </div>
      </Card>
    </Link>
  );
}
