import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../api/auth.js';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage, errorFields } from '../api/client.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';

const schema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(120),
    email: z.string().email('Enter a valid email'),
    studentId: z
      .string()
      .min(3, 'Student ID must be at least 3 characters')
      .regex(/^[a-zA-Z0-9-_]+$/, 'Only letters, numbers, dashes and underscores'),
    batch: z.string().max(20).optional(),
    session: z.string().max(40).optional(),
    phone: z
      .string()
      .refine((v) => v === '' || /^[0-9+\-\s()]{6,20}$/.test(v), 'Invalid phone number')
      .optional(),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[a-z]/, 'Needs a lowercase letter')
      .regex(/[A-Z]/, 'Needs an uppercase letter')
      .regex(/[0-9]/, 'Needs a number'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });

export default function Register() {
  const { push } = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [verificationUrl, setVerificationUrl] = useState('');

  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ confirm, ...values }) => {
    setError('');
    setVerificationUrl('');
    try {
      const result = await authApi.register(values);
      // In dev, the server returns a direct verification link (no email).
      if (result.verificationUrl) {
        setVerificationUrl(result.verificationUrl);
        push({ type: 'success', message: 'Account created! Verify your email below.' });
      } else {
        push({ type: 'success', message: 'Account created! Check your email to verify.' });
        navigate('/login');
      }
    } catch (err) {
      const fields = errorFields(err);
      if (Object.keys(fields).length) {
        Object.entries(fields).forEach(([k, msg]) => setFieldError(k, { message: msg }));
      } else {
        setError(errorMessage(err));
      }
    }
  };

  if (verificationUrl) {
    return (
      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Verify your email</h1>
        <Alert type="success" className="mt-4">
          Account created! Click the link below to verify your email.
        </Alert>
        <a href={verificationUrl} className="btn-primary mt-4 w-full">
          Verify my email
        </a>
        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          After verifying, an admin must approve your account before you can log in.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Already a member? <Link to="/login" className="font-medium text-brand-600 hover:underline">Log in</Link>
      </p>

      {error && <Alert type="error" className="mt-4">{error}</Alert>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Input label="Full name" id="name" placeholder="Rahim Ahmed" error={errors.name?.message} {...register('name')} />
        <Input label="Email" type="email" id="email" placeholder="you@student.edu" error={errors.email?.message} {...register('email')} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Student ID" id="studentId" placeholder="STU-1001" error={errors.studentId?.message} {...register('studentId')} />
          <Input label="Batch" id="batch" placeholder="2023" error={errors.batch?.message} {...register('batch')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Session" id="session" placeholder="2022-2023" error={errors.session?.message} {...register('session')} />
          <Input label="Phone" id="phone" placeholder="+8801..." error={errors.phone?.message} {...register('phone')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Password" type="password" id="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
          <Input label="Confirm password" type="password" id="confirm" placeholder="••••••••" error={errors.confirm?.message} {...register('confirm')} />
        </div>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>
    </Card>
  );
}
