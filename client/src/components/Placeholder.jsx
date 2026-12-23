import { Construction } from 'lucide-react';
import Card from '../components/ui/Card.jsx';

/**
 * Temporary placeholder for modules built in later phases (wings, events,
 * problems, contests, leaderboard, etc.).
 */
export default function Placeholder({ title, description }) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <Card className="w-full p-8">
        <Construction className="mx-auto h-10 w-10 text-brand-500" />
        <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {description || 'This module is coming in the next build phase.'}
        </p>
      </Card>
    </div>
  );
}
