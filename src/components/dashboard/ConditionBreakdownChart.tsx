'use client';

import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '@/providers/AppProviders';
import type { PatientCondition } from '@/types';

const CONDITION_COLORS: Record<PatientCondition, string> = {
  Stable: '#10B981',
  Recovering: '#3B82F6',
  Observation: '#F59E0B',
  Critical: '#EF4444',
};

interface ConditionPoint {
  condition: PatientCondition;
  count: number;
  percentage: number;
}

export const ConditionBreakdownChart = React.memo(
  function ConditionBreakdownChart({ data }: { data: ConditionPoint[] }) {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const nonZero = data.filter((item) => item.count > 0);
    const chartData =
      nonZero.length > 0
        ? nonZero
        : [{ condition: 'Stable' as PatientCondition, count: 1, percentage: 0 }];

    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="mb-3">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Patient Condition Breakdown
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Current clinical status across all active patients
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
          <div className="h-[185px] w-full sm:col-span-5">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="count"
                  nameKey="condition"
                  cx="50%"
                  cy="50%"
                  innerRadius={46}
                  outerRadius={72}
                  paddingAngle={nonZero.length > 1 ? 3 : 0}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.condition}
                      fill={
                        nonZero.length > 0
                          ? CONDITION_COLORS[entry.condition]
                          : isDark
                            ? '#1F2937'
                            : '#E2E8F0'
                      }
                    />
                  ))}
                </Pie>
                {nonZero.length > 0 && (
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E2E8F0',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: isDark ? '#F8FAFC' : '#0F172A',
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 sm:col-span-7">
            {data.map((item) => (
              <div
                key={item.condition}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] px-2.5 py-2 text-xs dark:border-[#1F2937]"
              >
                <span className="flex items-center gap-2 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: CONDITION_COLORS[item.condition] }}
                  />
                  {item.condition}
                </span>
                <span className="whitespace-nowrap tabular-nums font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
);
