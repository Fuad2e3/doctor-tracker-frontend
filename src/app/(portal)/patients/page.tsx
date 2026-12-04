'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Users,
} from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { PatientFormModal } from '@/components/patients/PatientFormModal';
import { InitialAvatar } from '@/components/ui/Avatar';
import { ConditionBadge } from '@/components/ui/Badge';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeletons';
import { useDebounce } from '@/hooks/useDebounce';
import { ApiError, apiFetch } from '@/lib/api';
import { useToast } from '@/providers/AppProviders';
import type {
  DoctorsMeta,
  PaginatedResponse,
  Patient,
  PatientCondition,
  PatientGender,
} from '@/types';

const PatientTableRow = React.memo(function PatientTableRow({
  patient,
  onEdit,
  onDelete,
}: {
  patient: Patient;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}) {
  const doctorInfo =
    typeof patient.doctorId === 'object' && patient.doctorId !== null
      ? patient.doctorId
      : null;

  return (
    <tr className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <InitialAvatar name={patient.name} />
          <div className="min-w-0">
            <p className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {patient.name}
            </p>
            <p className="truncate text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
              {patient.phone}
              {patient.email ? ` • ${patient.email}` : ''}
            </p>
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-sm tabular-nums text-[#0F172A] dark:text-slate-200">
        {patient.age} yrs • {patient.gender}
      </td>
      <td className="px-4 py-4">
        <ConditionBadge condition={patient.condition} />
      </td>
      <td className="max-w-[200px] truncate px-4 py-4 text-sm text-[#0F172A] dark:text-slate-200">
        {patient.diagnosis}
      </td>
      <td className="px-4 py-4">
        {doctorInfo ? (
          <div>
            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
              {doctorInfo.name}
            </p>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              {doctorInfo.specialization}
            </p>
          </div>
        ) : (
          <span className="text-xs text-[#64748B]">Unassigned</span>
        )}
      </td>
      <td className="px-4 py-4 text-sm tabular-nums text-[#64748B] dark:text-[#94A3B8]">
        {new Date(patient.visitDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(patient)}
            aria-label={`Edit ${patient.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(patient)}
            aria-label={`Delete ${patient.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-red-50 hover:text-red-600 dark:text-[#94A3B8] dark:hover:bg-red-950/60 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
});

export default function PatientsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [condition, setCondition] = useState<PatientCondition | ''>('');
  const [doctorId, setDoctorId] = useState('');
  const [gender, setGender] = useState<PatientGender | ''>('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data: meta } = useQuery({
    queryKey: ['doctors-meta'],
    queryFn: () => apiFetch<DoctorsMeta>('/doctors/meta'),
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'patients',
      page,
      limit,
      debouncedSearch,
      condition,
      doctorId,
      gender,
      fromDate,
      toDate,
    ],
    queryFn: () =>
      apiFetch<PaginatedResponse<Patient>>('/patients', {
        params: {
          page,
          limit,
          search: debouncedSearch,
          condition,
          doctorId,
          gender,
          fromDate,
          toDate,
          sortBy: 'visitDate',
          sortOrder: 'desc',
        },
      }),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/patients/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
      void queryClient.invalidateQueries({ queryKey: ['doctor-patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      toast.success('Patient deleted successfully');
      setDeletingPatient(null);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to delete patient'
      );
    },
  });

  const resetFilters = useCallback(() => {
    setSearch('');
    setCondition('');
    setDoctorId('');
    setGender('');
    setFromDate('');
    setToDate('');
    setPage(1);
  }, []);

  const hasActiveFilters = Boolean(
    search || condition || doctorId || gender || fromDate || toDate
  );

  const patients = data?.items ?? [];
  const totalPatients = data?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Patients
          </h1>
          <span className="rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#64748B] dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#94A3B8]">
            {totalPatients} Total
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPatient(null);
            setFormOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <Plus className="h-4 w-4" />
          Add Patient
        </button>
      </div>

      {/* Filter Toolbar */}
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
              placeholder="Search patients by name, diagnosis, phone..."
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            />
          </div>

          {/* Mobile Line 2 */}
          <div className="flex items-center gap-2 lg:hidden">
            <select
              aria-label="Filter by condition"
              value={condition}
              onChange={(e) => {
                setCondition(e.target.value as PatientCondition | '');
                setPage(1);
              }}
              className="h-10 flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="">All Conditions</option>
              <option value="Stable">Stable</option>
              <option value="Recovering">Recovering</option>
              <option value="Observation">Observation</option>
              <option value="Critical">Critical</option>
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

          {/* Desktop Filters / Expandable Mobile Filters */}
          <div
            className={`${
              mobileFiltersOpen ? 'grid' : 'hidden'
            } grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center`}
          >
            <select
              aria-label="Condition"
              value={condition}
              onChange={(e) => {
                setCondition(e.target.value as PatientCondition | '');
                setPage(1);
              }}
              className="hidden h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none lg:block dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="">Condition</option>
              <option value="Stable">Stable</option>
              <option value="Recovering">Recovering</option>
              <option value="Observation">Observation</option>
              <option value="Critical">Critical</option>
            </select>

            <select
              aria-label="Assigned Doctor"
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="">All Doctors</option>
              {meta?.doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Gender"
              value={gender}
              onChange={(e) => {
                setGender(e.target.value as PatientGender | '');
                setPage(1);
              }}
              className="h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
            >
              <option value="">Gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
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

      {/* Table / Cards */}
      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error ? error.message : 'Failed to load patients.'
          }
          onRetry={() => void refetch()}
        />
      ) : patients.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No patients found"
          description={
            hasActiveFilters
              ? 'Try adjusting or clearing your active search and condition filters.'
              : 'Add your first patient record to start tracking clinical visits.'
          }
          actionLabel={hasActiveFilters ? 'Reset Filters' : 'Add Patient'}
          onAction={
            hasActiveFilters
              ? resetFilters
              : () => {
                  setEditingPatient(null);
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
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-4 py-3.5">Age / Gender</th>
                  <th className="px-4 py-3.5">Condition</th>
                  <th className="px-4 py-3.5">Diagnosis</th>
                  <th className="px-4 py-3.5">Assigned Doctor</th>
                  <th className="px-4 py-3.5">Visit Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1F2937]">
                {patients.map((patient) => (
                  <PatientTableRow
                    key={patient._id}
                    patient={patient}
                    onEdit={(pat) => {
                      setEditingPatient(pat);
                      setFormOpen(true);
                    }}
                    onDelete={setDeletingPatient}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-[#E2E8F0] md:hidden dark:divide-[#1F2937]">
            {patients.map((patient) => {
              const doctorInfo =
                typeof patient.doctorId === 'object' && patient.doctorId !== null
                  ? patient.doctorId
                  : null;

              return (
                <div key={patient._id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <InitialAvatar name={patient.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {patient.name}
                        </p>
                        <p className="text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                          {patient.age} yrs • {patient.gender} • {patient.phone}
                        </p>
                      </div>
                    </div>
                    <ConditionBadge condition={patient.condition} />
                  </div>

                  <p className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
                    {patient.diagnosis}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      <p className="font-medium text-[#0F172A] dark:text-slate-200">
                        {doctorInfo ? doctorInfo.name : 'Unassigned'}
                      </p>
                      <p className="tabular-nums">
                        {new Date(patient.visitDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPatient(patient);
                          setFormOpen(true);
                        }}
                        aria-label={`Edit ${patient.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] dark:border-[#1F2937] dark:text-[#94A3B8]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingPatient(patient)}
                        aria-label={`Delete ${patient.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-red-600 dark:border-[#1F2937] dark:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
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

      <PatientFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        patient={editingPatient}
        doctors={meta?.doctors ?? []}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingPatient)}
        onClose={() => setDeletingPatient(null)}
        onConfirm={() => {
          if (deletingPatient) deleteMutation.mutate(deletingPatient._id);
        }}
        title="Delete Patient"
        description={`Permanently remove ${deletingPatient?.name ?? 'this patient'} from the registry?`}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
