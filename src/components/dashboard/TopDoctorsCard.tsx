'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { SpecializationBadge } from '@/components/ui/Badge';

interface TopDoctorItem {
  doctorId: string;
  name: string;
  specialization: string;
  hospital: string;
  patientCount: number;
}

export const TopDoctorsCard = React.memo(function TopDoctorsCard({
  doctors,
}: {
  doctors: TopDoctorItem[];
}) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-[#1F2937] dark:bg-[#111827]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Top Active Doctors
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Highest patient caseloads across hospitals
          </p>
        </div>
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:underline dark:text-[#14B8A6]"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {doctors.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
          No doctor records available yet.
        </p>
      ) : (
        <div className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
          {doctors.slice(0, 5).map((doc) => (
            <div
              key={doc.doctorId}
              className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {doc.name}
                </p>
                <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {doc.hospital}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span className="hidden sm:inline-flex">
                  <SpecializationBadge label={doc.specialization} />
                </span>
                <Link
                  href={`/doctors?doctorId=${doc.doctorId}`}
                  className="inline-flex h-7 items-center rounded-full bg-[#F0FDFA] px-2.5 text-xs font-semibold tabular-nums text-[#0D9488] transition-colors hover:bg-teal-100 dark:bg-[#042F2E] dark:text-[#5EEAD4] dark:hover:bg-teal-900/70"
                >
                  {doc.patientCount} Patients
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
