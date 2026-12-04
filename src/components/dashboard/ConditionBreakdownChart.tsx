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
    const totalPatients = data.reduce((sum, item) => sum + item.count, 0);
    const favorableCount = data
      .filter((item) => item.condition === 'Stable' || item.condition === 'Recovering')
      .reduce((sum, item) => sum + item.count, 0);
    const attentionCount = data
      .filter((item) => item.condition === 'Observation' || item.condition === 'Critical')
      .reduce((sum, item) => sum + item.count, 0);
    const favorableRate =
      totalPatients > 0 ? Math.round((favorableCount / totalPatients) * 100) : 0;

    const chartData =
      nonZero.length > 0
        ? nonZero
        : [{ condition: 'Stable' as PatientCondition, count: 1, percentage: 0 }];

    return (
      <div className="flex h-full flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
        <div>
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

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#E2E8F0] pt-3 dark:border-[#1F2937]">
          <div className="rounded-lg bg-[#F8FAFC] px-2.5 py-2 dark:bg-[#0B1120]">
            <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Active Total
            </p>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-[#0F172A] dark:text-[#F8FAFC]">
              {totalPatients}
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50/70 px-2.5 py-2 dark:bg-emerald-950/30">
            <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              Recovery Rate
            </p>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
              {favorableRate}%
            </p>
          </div>
          <div className="rounded-lg bg-amber-50/70 px-2.5 py-2 dark:bg-amber-950/30">
            <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
              Priority Watch
            </p>
            <p className="mt-0.5 text-sm font-bold tabular-nums text-amber-700 dark:text-amber-300">
              {attentionCount}
            </p>
          </div>
        </div>
      </div>
    );
  }
);
