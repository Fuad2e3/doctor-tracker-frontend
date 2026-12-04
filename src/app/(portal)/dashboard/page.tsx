'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  Calendar,
  Plus,
  Stethoscope,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { AdmissionsTrendChart } from '@/components/dashboard/AdmissionsTrendChart';
import { ConditionBreakdownChart } from '@/components/dashboard/ConditionBreakdownChart';
import { PatientsPerDoctorChart } from '@/components/dashboard/PatientsPerDoctorChart';
import { RecentPatientsCard } from '@/components/dashboard/RecentPatientsCard';
import { TopDoctorsCard } from '@/components/dashboard/TopDoctorsCard';
import { DoctorFormModal } from '@/components/doctors/DoctorFormModal';
import { ErrorState } from '@/components/ui/EmptyState';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { apiFetch } from '@/lib/api';
import type { AnalyticsRange, DashboardAnalytics } from '@/types';

const RANGE_OPTIONS: Array<{ value: AnalyticsRange; label: string }> = [
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: '1y', label: 'Last 1 Year' },
  { value: 'all', label: 'All Time' },
];

export default function DashboardPage() {
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard-analytics', range],
    queryFn: () =>
      apiFetch<DashboardAnalytics>('/dashboard/analytics', {
        params: { range },
      }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Real-time clinical overview &amp; performance analytics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
            <select
              aria-label="Analytics time range"
              value={range}
              onChange={(e) => setRange(e.target.value as AnalyticsRange)}
              className="h-10 rounded-xl border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm font-medium text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#F8FAFC]"
            >
              {RANGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setAddDoctorOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0D9488] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <Plus className="h-4 w-4" />
            Add Doctor
          </button>
        </div>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Failed to load dashboard analytics.'
          }
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <>
          {/* KPI Summary Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-teal-300 dark:border-[#1F2937] dark:bg-[#111827] dark:hover:border-teal-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                  Total Doctors
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0D9488] dark:bg-[#042F2E] dark:text-[#14B8A6]">
                  <Stethoscope className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                  {data.summary.totalDoctors}
                </span>
                <span className="whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-950/90 dark:text-emerald-300">
                  +{data.summary.newDoctorsInRange} in range
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                  Total Patients
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                  {data.summary.totalPatients.toLocaleString()}
                </span>
                <span className="whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-950/90 dark:text-emerald-300">
                  +{data.summary.newPatientsInRange} visits
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                  Avg Patients / Doctor
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Activity className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                  {data.summary.avgPatientsPerDoctor}
                </span>
                <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                  caseload ratio
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                  Critical Cases
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/70 dark:text-red-400">
                  <AlertTriangle className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
                  {data.summary.criticalPatients}
                </span>
                <span className="whitespace-nowrap rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700 dark:bg-red-950/90 dark:text-red-300">
                  Priority care
                </span>
              </div>
            </div>
          </div>

          {/* Primary Charts */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <AdmissionsTrendChart data={data.dateBasedStats} />
            </div>
            <div className="lg:col-span-5">
              <PatientsPerDoctorChart data={data.patientsPerDoctor} />
            </div>
          </div>

          {/* Secondary Breakdown & Recent Patient Visits */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ConditionBreakdownChart data={data.conditionBreakdown} />
            </div>
            <div className="lg:col-span-7">
              <RecentPatientsCard patients={data.recentPatients} />
            </div>
          </div>

          {/* Top Active Doctors */}
          <TopDoctorsCard doctors={data.patientsPerDoctor} />
        </>
      ) : null}

      <DoctorFormModal
        open={addDoctorOpen}
        onClose={() => setAddDoctorOpen(false)}
      />
    </div>
  );
}
