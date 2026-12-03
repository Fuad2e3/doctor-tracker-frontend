'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Activity,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ApiError } from '@/lib/api';
import { useAuth, useTheme, useToast } from '@/providers/AppProviders';

const authSchema = z.object({
  name: z.string().optional(),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type AuthFormValues = z.infer<typeof authSchema>;

export default function LoginPage() {
  const { login, register: registerAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const fillDemoAdmin = () => {
    setMode('login');
    setErrorMessage(null);
    setValue('email', 'admin@doctortracker.io', { shouldValidate: true });
    setValue('password', 'Admin@1234', { shouldValidate: true });
  };

  const onSubmit = async (values: AuthFormValues) => {
    setErrorMessage(null);
    try {
      if (mode === 'register') {
        const cleanName = (values.name || '').trim();
        if (cleanName.length < 2) {
          setErrorMessage('Full name must be at least 2 characters.');
          return;
        }
        await registerAccount(cleanName, values.email, values.password);
        toast.success('Admin account created successfully');
      } else {
        await login(values.email, values.password);
        toast.success('Welcome back to Doctor Tracker');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Unable to authenticate. Please try again.');
      }
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12 dark:bg-[#0B1120]">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-sm transition-colors hover:bg-slate-50 dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
      >
        {theme === 'dark' ? (
          <Moon className="h-4 w-4 text-[#14B8A6]" />
        ) : (
          <Sun className="h-4 w-4 text-[#0D9488]" />
        )}
      </button>

      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-sm sm:p-8 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Doctor Tracker
            </h1>
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Clinical Administration Portal
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {mode === 'login' ? 'Sign in to your account' : 'Create admin account'}
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            {mode === 'login'
              ? 'Manage doctors, patient records, and real-time analytics.'
              : 'Register a new administrator to access the portal.'}
          </p>
        </div>

        {mode === 'login' && (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-[#F0FDFA] px-3.5 py-2.5 dark:border-teal-900/70 dark:bg-[#042F2E]/70">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
                Demo Admin Ready
              </p>
              <p className="truncate text-[11px] text-teal-700/90 dark:text-teal-300/80">
                admin@doctortracker.io
              </p>
            </div>
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 text-xs font-medium text-white transition-colors hover:bg-[#0F766E]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Fill Demo
            </button>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/80 dark:bg-red-950/50 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="name"
                  type="text"
                  placeholder="Dr. Admin User"
                  {...register('name')}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@doctortracker.io"
                {...register('email')}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Minimum 8 characters"
                {...register('password')}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] hover:text-[#0F172A] dark:hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 w-full items-center justify-center rounded-xl bg-[#0D9488] text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {isSubmitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Admin Account'}
          </button>
        </form>

        <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-center text-sm text-[#64748B] dark:border-[#1F2937] dark:text-[#94A3B8]">
          {mode === 'login' ? (
            <>
              Need a new admin account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#0D9488] hover:underline dark:text-[#14B8A6]"
              >
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage(null);
                }}
                className="font-semibold text-[#0D9488] hover:underline dark:text-[#14B8A6]"
              >
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
