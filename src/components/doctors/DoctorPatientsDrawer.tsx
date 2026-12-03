'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { PatientFormModal } from '@/components/patients/PatientFormModal';
import { ConditionBadge, SpecializationBadge } from '@/components/ui/Badge';
import { ConfirmDeleteModal } from '@/components/ui/ConfirmDeleteModal';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { ApiError, apiFetch } from '@/lib/api';
import { useToast } from '@/providers/AppProviders';
import type {
  Doctor,
  DoctorPatientsResponse,
  DoctorSummary,
  Patient,
  PatientCondition,
} from '@/types';

interface DoctorPatientsDrawerProps {
  doctor: Doctor | null;
  onClose: () => void;
  allDoctors: DoctorSummary[];
}

export function DoctorPatientsDrawer({
  doctor,
  onClose,
  allDoctors,
}: DoctorPatientsDrawerProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [condition, setCondition] = useState<PatientCondition | ''>('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setSearch('');
    setCondition('');
    setPage(1);
  }, [doctor?._id]);

  useEffect(() => {
    if (!doctor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !formOpen && !deletingPatient) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [doctor, formOpen, deletingPatient, onClose]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'doctor-patients',
      doctor?._id,
      page,
      debouncedSearch,
      condition,
    ],
    queryFn: () =>
      apiFetch<DoctorPatientsResponse>(`/doctors/${doctor!._id}/patients`, {
        params: {
          page,
          limit: 6,
          search: debouncedSearch,
          condition,
        },
      }),
    enabled: Boolean(doctor?._id),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (patientId: string) =>
      apiFetch(`/doctors/${doctor!._id}/patients/${patientId}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['doctor-patients', doctor?._id] });
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      toast.success('Patient removed from doctor list');
      setDeletingPatient(null);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to remove patient'
      );
    },
  });

  if (!doctor) return null;

  const patients = data?.items ?? [];
  const totalAssigned = data?.pagination.total ?? doctor.patientCount ?? 0;

  return (
    <>
      <div
        className="fixed inset-0 z-40 !mt-0 flex justify-end bg-slate-900/45 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        aria-label={`Patients assigned to ${doctor.name}`}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="flex h-full w-full max-w-[460px] flex-col border-l border-[#E2E8F0] bg-white shadow-2xl dark:border-[#1F2937] dark:bg-[#111827]">
          {/* Header */}
          <div className="border-b border-[#E2E8F0] px-6 py-5 dark:border-[#1F2937]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {doctor.name}
                  </h2>
                  <SpecializationBadge label={doctor.specialization} />
                </div>
                <p className="mt-1 truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {doctor.hospital} • {doctor.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Assigned Patients ({totalAssigned})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingPatient(null);
                  setFormOpen(true);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Patient
              </button>
            </div>

            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filter doctor's patients..."
                  className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
                />
              </div>
              <select
                aria-label="Filter by condition"
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value as PatientCondition | '');
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
              >
                <option value="">All Status</option>
                <option value="Stable">Stable</option>
                <option value="Recovering">Recovering</option>
                <option value="Observation">Observation</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {isLoading ? (
              <div className="space-y-3 animate-pulse">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 rounded-xl border border-[#E2E8F0] bg-slate-50 dark:border-[#1F2937] dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : isError ? (
              <ErrorState
                message={
                  error instanceof Error
                    ? error.message
                    : 'Could not load assigned patients.'
                }
                onRetry={() => void refetch()}
              />
            ) : patients.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No assigned patients"
                description={
                  search || condition
                    ? 'Try clearing your search or status filter.'
                    : `No patients have been assigned to ${doctor.name} yet.`
                }
                actionLabel="Add Patient"
                onAction={() => {
                  setEditingPatient(null);
                  setFormOpen(true);
                }}
              />
            ) : (
              <div className="space-y-3">
                {patients.map((patient) => (
                  <div
                    key={patient._id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-teal-300 dark:border-[#1F2937] dark:bg-[#0B1120] dark:hover:border-teal-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {patient.name}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                          <span className="tabular-nums">
                            {patient.age} yrs • {patient.gender}
                          </span>
                          <ConditionBadge condition={patient.condition} />
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPatient(patient);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${patient.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingPatient(patient)}
                          aria-label={`Delete ${patient.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-red-50 hover:text-red-600 dark:text-[#94A3B8] dark:hover:bg-red-950/60 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 truncate text-xs font-medium text-[#0F172A] dark:text-slate-200">
                      {patient.diagnosis}
                    </p>
                    <p className="mt-1 tabular-nums text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Visit:{' '}
                      {new Date(patient.visitDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      {' • '}
                      {patient.phone}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {data?.pagination && data.pagination.total > 0 && (
            <Pagination
              pagination={data.pagination}
              onPageChange={setPage}
              compact
            />
          )}
        </div>
      </div>

      <PatientFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        patient={editingPatient}
        doctors={allDoctors}
        lockedDoctorId={editingPatient ? undefined : doctor._id}
        lockedDoctorName={editingPatient ? undefined : doctor.name}
      />

      <ConfirmDeleteModal
        open={Boolean(deletingPatient)}
        onClose={() => setDeletingPatient(null)}
        onConfirm={() => {
          if (deletingPatient) deleteMutation.mutate(deletingPatient._id);
        }}
        title="Remove Patient"
        description={`Remove ${deletingPatient?.name ?? 'this patient'} from ${doctor.name}'s patient list? This action permanently deletes the patient record.`}
        isDeleting={deleteMutation.isPending}
      />
    </>
  );
}
