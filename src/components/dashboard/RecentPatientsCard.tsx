'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { InitialAvatar } from '@/components/ui/Avatar';
import { ConditionBadge } from '@/components/ui/Badge';
import type { Patient } from '@/types';

export const RecentPatientsCard = React.memo(function RecentPatientsCard({
  patients,
}: {
  patients: Patient[];
}) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1F2937] dark:bg-[#111827]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Recent Patient Visits
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Latest clinical checkups across assigned doctors
          </p>
        </div>
        <Link
          href="/patients"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:underline dark:text-[#14B8A6]"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {patients.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
          No recent patient visits recorded yet.
        </p>
      ) : (
        <div className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
          {patients.slice(0, 5).map((patient) => {
            const doctorInfo =
              typeof patient.doctorId === 'object' && patient.doctorId !== null
                ? patient.doctorId
                : null;

            return (
              <div
                key={patient._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <InitialAvatar name={patient.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {patient.name}
                    </p>
                    <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {patient.diagnosis}
                      {doctorInfo ? ` • ${doctorInfo.name}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <ConditionBadge condition={patient.condition} />
                  <span className="hidden text-xs tabular-nums text-[#64748B] sm:inline dark:text-[#94A3B8]">
                    {new Date(patient.visitDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
