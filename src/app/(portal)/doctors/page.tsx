'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { DoctorFormModal } from '@/components/doctors/DoctorFormModal';
import { DoctorPatientsDrawer } from '@/components/doctors/DoctorPatientsDrawer';
import { InitialAvatar } from '@/components/ui/Avatar';
import { SpecializationBadge } from '@/components/ui/Badge';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeletons';
import { useDebounce } from '@/hooks/useDebounce';
import { ApiError, apiFetch } from '@/lib/api';
import { useToast } from '@/providers/AppProviders';
import type { Doctor, DoctorsMeta, PaginatedResponse } from '@/types';

const DoctorTableRow = React.memo(function DoctorTableRow({
  doctor,
  onSelectPatients,
  onEdit,
  onDelete,
}: {
  doctor: Doctor;
  onSelectPatients: (doc: Doctor) => void;
  onEdit: (doc: Doctor) => void;
  onDelete: (doc: Doctor) => void;
}) {
  return (
    <tr className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <InitialAvatar name={doctor.name} />
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onSelectPatients(doctor)}
              className="text-left font-semibold text-[#0F172A] transition-colors hover:text-[#0D9488] focus-visible:outline-none focus-visible:underline dark:text-[#F8FAFC] dark:hover:text-[#14B8A6]"
            >
              {doctor.name}
            </button>
            <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
              {doctor.email}
            </p>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <SpecializationBadge label={doctor.specialization} />
      </td>
      <td className="px-4 py-4 text-sm text-[#0F172A] dark:text-slate-200">
        {doctor.hospital}
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-sm tabular-nums text-[#64748B] dark:text-[#94A3B8]">
        {doctor.phone}
      </td>
      <td className="px-4 py-4">
        <button
          type="button"
          onClick={() => onSelectPatients(doctor)}
          className="inline-flex h-8 whitespace-nowrap items-center rounded-full bg-[#F0FDFA] px-3 text-xs font-semibold tabular-nums text-[#0D9488] transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] dark:bg-[#042F2E] dark:text-[#5EEAD4] dark:hover:bg-teal-900/70"
        >
          {doctor.patientCount ?? 0} Patients
        </button>
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(doctor)}
            aria-label={`Edit ${doctor.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(doctor)}
            aria-label={`Delete ${doctor.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-red-50 hover:text-red-600 dark:text-[#94A3B8] dark:hover:bg-red-950/60 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
});

function DoctorsContent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const initialDoctorId = searchParams.get('doctorId');

  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [hospital, setHospital] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'name' | 'patientCount'>('createdAt');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [deletingDoctor, setDeletingDoctor] = useState<Doctor | null>(null);
  const [drawerDoctor, setDrawerDoctor] = useState<Doctor | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data: meta } = useQuery({
    queryKey: ['doctors-meta'],
    queryFn: () => apiFetch<DoctorsMeta>('/doctors/meta'),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'doctors',
      page,
      limit,
      debouncedSearch,
      specialization,
      hospital,
      fromDate,
      toDate,
      sortBy,
    ],
    queryFn: () =>
      apiFetch<PaginatedResponse<Doctor>>('/doctors', {
        params: {
          page,
          limit,
          search: debouncedSearch,
          specialization,
          hospital,
          fromDate,
          toDate,
          sortBy,
          sortOrder: sortBy === 'name' ? 'asc' : 'desc',
        },
      }),
    placeholderData: keepPreviousData,
  });

  // Open drawer automatically when navigated from Dashboard with ?doctorId=...
  useEffect(() => {
    if (!initialDoctorId) return;
    const match = data?.items.find((doc) => doc._id === initialDoctorId);
    if (match) {
      setDrawerDoctor(match);
      return;
    }
    apiFetch<Doctor>(`/doctors/${initialDoctorId}`)
      .then((doc) => setDrawerDoctor(doc))
      .catch(() => {});
  }, [initialDoctorId, data?.items]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/doctors/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
      void queryClient.invalidateQueries({ queryKey: ['doctors-meta'] });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      toast.success('Doctor and assigned patients deleted');
      if (drawerDoctor?._id === deletingDoctor?._id) {
        setDrawerDoctor(null);
      }
      setDeletingDoctor(null);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to delete doctor'
      );
    },
  });

  const resetFilters = useCallback(() => {
    setSearch('');
    setSpecialization('');
    setHospital('');
    setFromDate('');
    setToDate('');
    setSortBy('createdAt');
    setPage(1);
  }, []);

  const hasActiveFilters = Boolean(
    search || specialization || hospital || fromDate || toDate
  );

  const doctors = data?.items ?? [];
  const totalDoctors = data?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Doctors
          </h1>
          <span className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#64748B] dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#94A3B8]">
            {totalDoctors} Total
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingDoctor(null);
            setFormOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <Plus className="h-4 w-4" />
          Add Doctor
        </button>
      </div>

      {/* Filter & Search Toolbar (2-line compact on mobile, single bar on desktop) */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-[#1F2937] dark:bg-[#111827]">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, hospital, email..."
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>

          {/* Mobile Line 2: Primary filter + expand button */}
          <div className="flex items-center gap-2 lg:hidden">
            <select
              aria-label="Filter by specialization"
              value={specialization}
              onChange={(e) => {
                setSpecialization(e.target.value);
                setPage(1);
              }}
              className="h-10 flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="">All Specializations</option>
              {meta?.specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>
          </div>

          {/* Desktop inline filters / Mobile expandable extra filters */}
          <div
            className={`${
              mobileFiltersOpen ? 'grid' : 'hidden'
            } grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center`}
          >
            <select
              aria-label="Specialization"
              value={specialization}
              onChange={(e) => {
                setSpecialization(e.target.value);
                setPage(1);
              }}
              className="hidden h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none lg:block dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="">Specialization</option>
              {meta?.specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>

            <select
              aria-label="Hospital"
              value={hospital}
              onChange={(e) => {
                setHospital(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="">All Hospitals</option>
              {meta?.hospitals.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                Date:
              </span>
              <input
                type="date"
                aria-label="From date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
                className="h-10 flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
              />
              <span className="text-xs text-[#64748B]">–</span>
              <input
                type="date"
                aria-label="To date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
                className="h-10 flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
              />
            </div>

            <select
              aria-label="Sort doctors"
              value={sortBy}
              onChange={(e) => {
                setSortBy(
                  e.target.value as 'createdAt' | 'name' | 'patientCount'
                );
                setPage(1);
              }}
              className="h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="createdAt">Newest First</option>
              <option value="patientCount">Most Patients</option>
              <option value="name">Name (A–Z)</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Table / Mobile Cards */}
      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Failed to load doctors.'
          }
          onRetry={() => void refetch()}
        />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="h-6 w-6" />}
          title="No doctors found"
          description={
            hasActiveFilters
              ? 'No doctors match your active search or date filters.'
              : 'Get started by adding your first doctor to the clinical portal.'
          }
          actionLabel={hasActiveFilters ? 'Reset Filters' : 'Add Doctor'}
          onAction={
            hasActiveFilters
              ? resetFilters
              : () => {
                  setEditingDoctor(null);
                  setFormOpen(true);
                }
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1F2937] dark:bg-[#111827]">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#94A3B8]">
                <tr>
                  <th className="px-5 py-3.5">Doctor</th>
                  <th className="px-4 py-3.5">Specialization</th>
                  <th className="px-4 py-3.5">Hospital</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">Patients</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
                {doctors.map((doctor) => (
                  <DoctorTableRow
                    key={doctor._id}
                    doctor={doctor}
                    onSelectPatients={setDrawerDoctor}
                    onEdit={(doc) => {
                      setEditingDoctor(doc);
                      setFormOpen(true);
                    }}
                    onDelete={setDeletingDoctor}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-[#E2E8F0] md:hidden dark:divide-[#1F2937]">
            {doctors.map((doctor) => (
              <div key={doctor._id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <InitialAvatar name={doctor.name} size="sm" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setDrawerDoctor(doctor)}
                        className="truncate text-left font-semibold text-[#0F172A] hover:text-[#0D9488] dark:text-[#F8FAFC]"
                      >
                        {doctor.name}
                      </button>
                      <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                        {doctor.email}
                      </p>
                    </div>
                  </div>
                  <SpecializationBadge label={doctor.specialization} />
                </div>

                <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <p className="font-medium text-[#0F172A] dark:text-slate-200">
                    {doctor.hospital}
                  </p>
                  <p className="mt-0.5 tabular-nums">{doctor.phone}</p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setDrawerDoctor(doctor)}
                    className="inline-flex h-10 items-center rounded-full bg-[#F0FDFA] px-3.5 text-xs font-semibold tabular-nums text-[#0D9488] dark:bg-[#042F2E] dark:text-[#5EEAD4]"
                  >
                    {doctor.patientCount ?? 0} Patients
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDoctor(doctor);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${doctor.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] dark:border-[#1F2937] dark:text-[#94A3B8]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingDoctor(doctor)}
                      aria-label={`Delete ${doctor.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-red-600 dark:border-[#1F2937] dark:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {data?.pagination && (
            <Pagination
              pagination={data.pagination}
              onPageChange={setPage}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
            />
          )}
        </div>
      )}

      <DoctorFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        doctor={editingDoctor}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingDoctor)}
        onClose={() => setDeletingDoctor(null)}
        onConfirm={() => {
          if (deletingDoctor) deleteMutation.mutate(deletingDoctor._id);
        }}
        title="Delete Doctor"
        description={`Delete ${deletingDoctor?.name ?? 'this doctor'}? All patients assigned to this doctor (${deletingDoctor?.patientCount ?? 0}) will also be deleted.`}
        isDeleting={deleteMutation.isPending}
      />

      <DoctorPatientsDrawer
        doctor={drawerDoctor}
        onClose={() => setDrawerDoctor(null)}
        allDoctors={meta?.doctors ?? []}
      />
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <DoctorsContent />
    </Suspense>
  );
}
