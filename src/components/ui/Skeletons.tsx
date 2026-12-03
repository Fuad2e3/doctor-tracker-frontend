import React from 'react';

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1F2937] dark:bg-[#111827]"
          >
            <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-8 w-20 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7 dark:border-[#1F2937] dark:bg-[#111827]" />
        <div className="h-80 rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5 dark:border-[#1F2937] dark:bg-[#111827]" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1F2937] dark:bg-[#111827]">
      <div className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-5 py-4 animate-pulse">
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="hidden h-6 w-24 rounded-full bg-slate-200 sm:block dark:bg-slate-800" />
            <div className="hidden h-4 w-32 rounded bg-slate-200 md:block dark:bg-slate-800" />
            <div className="h-8 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
