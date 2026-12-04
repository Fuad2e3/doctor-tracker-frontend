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
    <div className="flex h-full flex-col rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1F2937] dark:bg-[#111827]">
      <div className="mb-3 flex items-center justify-between gap-2">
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
        <>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B] dark:border-[#1F2937] dark:text-[#94A3B8]">
                  <th className="pb-2.5 pr-2">Patient</th>
                  <th className="pb-2.5 pr-2">Diagnosis</th>
                  <th className="pb-2.5 pr-2">Condition</th>
                  <th className="pb-2.5 pr-2">Doctor</th>
                  <th className="hidden pb-2.5 text-right xl:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
                {patients.slice(0, 5).map((patient) => {
                  const doctorInfo =
                    typeof patient.doctorId === 'object' && patient.doctorId !== null
                      ? patient.doctorId
                      : null;

                  return (
                    <tr
                      key={patient._id}
                      className="transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1F2937]/40"
                    >
                      <td className="py-2.5 pr-2">
                        <div className="flex items-center gap-2">
                          <InitialAvatar name={patient.name} size="sm" />
                          <span className="max-w-[92px] truncate font-semibold text-[#0F172A] xl:max-w-[125px] dark:text-[#F8FAFC]">
                            {patient.name}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-[90px] truncate py-2.5 pr-2 text-[#475569] xl:max-w-[130px] dark:text-[#CBD5E1]">
                        {patient.diagnosis}
                      </td>
                      <td className="py-2.5 pr-2">
                        <ConditionBadge condition={patient.condition} />
                      </td>
                      <td className="max-w-[95px] truncate py-2.5 pr-2 text-[#475569] xl:max-w-[125px] dark:text-[#CBD5E1]">
                        {doctorInfo ? doctorInfo.name : '—'}
                      </td>
                      <td className="hidden whitespace-nowrap py-2.5 text-right tabular-nums text-[#64748B] xl:table-cell dark:text-[#94A3B8]">
                        {new Date(patient.visitDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: '2-digit',
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-[#E2E8F0] sm:hidden dark:divide-[#1F2937]">
            {patients.slice(0, 5).map((patient) => {
              const doctorInfo =
                typeof patient.doctorId === 'object' && patient.doctorId !== null
                  ? patient.doctorId
                  : null;

              return (
                <div
                  key={patient._id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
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
                  <ConditionBadge condition={patient.condition} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
});
