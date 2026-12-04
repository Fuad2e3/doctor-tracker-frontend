'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '@/providers/AppProviders';

interface DoctorBarPoint {
  doctorId: string;
  name: string;
  shortName: string;
  specialization: string;
  patientCount: number;
}

export const PatientsPerDoctorChart = React.memo(
  function PatientsPerDoctorChart({ data }: { data: DoctorBarPoint[] }) {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const chartData = data.slice(0, 6);

    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Patients per Doctor
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Workload distribution across top active specialists
          </p>
        </div>

        <div className="h-[230px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? '#1F2937' : '#E2E8F0'}
              />
              <XAxis
                dataKey="shortName"
                interval={0}
                tick={{ fontSize: 10.5, fill: isDark ? '#94A3B8' : '#64748B' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#64748B' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(20,184,166,0.08)' : 'rgba(13,148,136,0.06)' }}
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
                formatter={(value: number) => [`${value} patients`, 'Assigned']}
                labelFormatter={(_label, payload) =>
                  payload?.[0]?.payload?.name ?? ''
                }
              />
              <Bar
                dataKey="patientCount"
                fill={isDark ? '#14B8A6' : '#0D9488'}
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }
);
