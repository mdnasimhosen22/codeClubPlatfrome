import { useEffect, useState } from 'react';

/**
 * Live countdown to a target date. Renders "2d 5h 3m" or "Started"/"Ended".
 */
export default function CountdownTimer({ target, onExpire }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = new Date(target).getTime() - now;

  if (diff <= 0) {
    return <span className="font-semibold text-slate-500 dark:text-slate-400">Started</span>;
  }

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  const parts = [];
  if (days) parts.push(`${days}d`);
  if (days || hours) parts.push(`${hours}h`);
  parts.push(`${mins}m`);
  if (!days) parts.push(`${secs}s`);

  return (
    <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">
      {parts.join(' ')}
    </span>
  );
}
