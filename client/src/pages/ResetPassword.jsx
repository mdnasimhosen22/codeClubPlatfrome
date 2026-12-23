import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../api/auth.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/client.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[a-z]/, 'Needs a lowercase letter')
      .regex(/[A-Z]/, 'Needs an uppercase letter')
      .regex(/[0-9]/, 'Needs a number'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const { push } = useToast();
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ confirm, ...values }) => {
    setError('');
    try {
      await authApi.resetPassword(token, values.password);
      push({ type: 'success', message: 'Password reset. Please log in.' });
      navigate('/login');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <Card className="p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Choose a new password</h1>
      {error && <Alert type="error" className="mt-4">{error}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Input label="New password" type="password" id="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
        <Input label="Confirm password" type="password" id="confirm" placeholder="••••••••" error={errors.confirm?.message} {...register('confirm')} />
        <Button type="submit" loading={isSubmitting} className="w-full" disabled={!token}>
          Reset password
        </Button>
        {!token && <p className="text-xs text-red-600">Reset token is missing or invalid.</p>}
      </form>
    </Card>
  );
}
