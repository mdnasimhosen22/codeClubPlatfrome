import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { problemsApi } from '../api/problems.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';

const COLORS = { easy: '#10b981', medium: '#f59e0b', hard: '#ef4444' };

export default function Progress() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['progress'], queryFn: problemsApi.progress });

  if (isLoading) return <Spinner fullPage label="Loading progress..." />;
  if (isError) return <Alert type="error">Failed to load progress.</Alert>;

  const pieData = [
    { name: 'Easy', value: data.byDifficulty.easy, color: COLORS.easy },
    { name: 'Medium', value: data.byDifficulty.medium, color: COLORS.medium },
    { name: 'Hard', value: data.byDifficulty.hard, color: COLORS.hard },
  ].filter((d) => d.value > 0);

  const weeklyData = data.weekly.map((w) => ({
    day: w.date.slice(5),
    solved: w.count,
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">My Progress</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <Card className="p-6 text-center">
          <p className="text-4xl font-bold text-brand-600">{data.totalSolved}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Total solved</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-4xl font-bold text-brand-600">{data.streak}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Day streak</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-4xl font-bold text-brand-600">{data.byDifficulty.hard}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Hard solved</p>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">By difficulty</h2>
          {pieData.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-slate-500">Solve problems to see your breakdown.</p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Last 7 days</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="solved" fill="#3563ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {data.topics?.length > 0 && (
        <Card className="mt-6 p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Topics</h2>
          <div className="flex flex-wrap gap-2">
            {data.topics.map((t) => (
              <span key={t.topic} className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                {t.topic} · {t.count}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
