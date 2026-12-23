import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/admin.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

export default function AdminSettings() {
  const { push } = useToast();
  const qc = useQueryClient();
  const { data: settings, isLoading } = useQuery({ queryKey: ['admin-settings'], queryFn: adminApi.settings });

  const save = useMutation({
    mutationFn: (body) => adminApi.updateSettings(body),
    onSuccess: () => {
      push({ type: 'success', message: 'Settings saved' });
      qc.invalidateQueries(['admin-settings']);
    },
    onError: (err) => push({ type: 'error', message: errorMessage(err) }),
  });

  if (isLoading) return <Spinner fullPage label="Loading settings..." />;

  const handleSave = (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    save.mutate({
      club: { name: form.get('name'), tagline: form.get('tagline') },
      points: {
        solveEasy: Number(form.get('solveEasy')),
        solveMedium: Number(form.get('solveMedium')),
        solveHard: Number(form.get('solveHard')),
        eventAttendance: Number(form.get('eventAttendance')),
        contestParticipation: Number(form.get('contestParticipation')),
        projectApprove: Number(form.get('projectApprove')),
        blogApprove: Number(form.get('blogApprove')),
      },
    });
  };

  const p = settings.points || {};

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>

      <form onSubmit={handleSave}>
        <Card className="p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Club info</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Club name" name="name" defaultValue={settings.club?.name} />
            <Input label="Tagline" name="tagline" defaultValue={settings.club?.tagline} />
          </div>
        </Card>

        <Card className="mt-6 p-6">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Point rules</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Input label="Easy solve" name="solveEasy" type="number" defaultValue={p.solveEasy ?? 1} />
            <Input label="Medium solve" name="solveMedium" type="number" defaultValue={p.solveMedium ?? 3} />
            <Input label="Hard solve" name="solveHard" type="number" defaultValue={p.solveHard ?? 5} />
            <Input label="Event attendance" name="eventAttendance" type="number" defaultValue={p.eventAttendance ?? 5} />
            <Input label="Contest participation" name="contestParticipation" type="number" defaultValue={p.contestParticipation ?? 5} />
            <Input label="Project approve" name="projectApprove" type="number" defaultValue={p.projectApprove ?? 10} />
            <Input label="Blog approve" name="blogApprove" type="number" defaultValue={p.blogApprove ?? 5} />
          </div>
        </Card>

        <Button type="submit" loading={save.isPending} className="mt-6">
          Save settings
        </Button>
      </form>
    </div>
  );
}
