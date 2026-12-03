'use client';

import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '@/providers/AppProviders';

interface AdmissionsPoint {
  date: string;
  label: string;
  patients: number;
  doctors: number;
}

export const AdmissionsTrendChart = React.memo(function AdmissionsTrendChart({
  data,
}: {
  data: AdmissionsPoint[];
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1F2937] dark:bg-[#111827]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Patient Admissions Over Time
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Date-based clinical visit volume &amp; doctor onboarding
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]" />
            Patients
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3B82F6]" />
            Doctors
          </span>
        </div>
      </div>

      <div className="h-[270px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="patientsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0D9488" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={isDark ? '#1F2937' : '#E2E8F0'}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#64748B' }}
              tickLine={false}
              axisLine={false}
              minTickGap={22}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#64748B' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E2E8F0',
                borderRadius: '10px',
                fontSize: '12px',
                color: isDark ? '#F8FAFC' : '#0F172A',
              }}
            />
            <Area
              type="monotone"
              dataKey="patients"
              name="Patients"
              stroke="#0D9488"
              strokeWidth={2.2}
              fill="url(#patientsGradient)"
            />
            <Area
              type="monotone"
              dataKey="doctors"
              name="Doctors"
              stroke="#3B82F6"
              strokeWidth={1.8}
              fillOpacity={0}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});
