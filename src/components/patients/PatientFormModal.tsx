'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { ApiError, apiFetch } from '@/lib/api';
import { useToast } from '@/providers/AppProviders';
import type { DoctorSummary, Patient } from '@/types';

const patientSchema = z.object({
  name: z.string().trim().min(2, 'Patient name is required').max(120),
  age: z.coerce.number().int().min(0, 'Min 0').max(130, 'Max 130'),
  gender: z.enum(['Male', 'Female', 'Other']),
  phone: z.string().trim().min(6, 'Phone is required').max(30),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  condition: z.enum(['Stable', 'Recovering', 'Observation', 'Critical']),
  diagnosis: z.string().trim().min(2, 'Diagnosis is required').max(200),
  doctorId: z.string().min(1, 'Please select a doctor'),
  visitDate: z.string().min(1, 'Visit date is required'),
  notes: z.string().max(1000).optional(),
});

type PatientFormValues = z.infer<typeof patientSchema>;

interface PatientFormModalProps {
  open: boolean;
  onClose: () => void;
  patient?: Patient | null;
  doctors: DoctorSummary[];
  lockedDoctorId?: string;
  lockedDoctorName?: string;
}

export function PatientFormModal({
  open,
  onClose,
  patient,
  doctors,
  lockedDoctorId,
  lockedDoctorName,
}: PatientFormModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEditing = Boolean(patient);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: '',
      age: 35,
      gender: 'Female',
      phone: '',
      email: '',
      condition: 'Stable',
      diagnosis: '',
      doctorId: lockedDoctorId ?? '',
      visitDate: new Date().toISOString().slice(0, 10),
      notes: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    const resolvedDoctorId =
      lockedDoctorId ??
      (typeof patient?.doctorId === 'string'
        ? patient.doctorId
        : patient?.doctorId?._id) ??
      doctors[0]?._id ??
      '';

    const visitDate = patient?.visitDate
      ? new Date(patient.visitDate).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    reset({
      name: patient?.name ?? '',
      age: patient?.age ?? 35,
      gender: patient?.gender ?? 'Female',
      phone: patient?.phone ?? '',
      email: patient?.email ?? '',
      condition: patient?.condition ?? 'Stable',
      diagnosis: patient?.diagnosis ?? '',
      doctorId: resolvedDoctorId,
      visitDate,
      notes: patient?.notes ?? '',
    });
  }, [open, patient, lockedDoctorId, doctors, reset]);

  const mutation = useMutation({
    mutationFn: (values: PatientFormValues) => {
      if (isEditing && patient) {
        return apiFetch<Patient>(`/patients/${patient._id}`, {
          method: 'PATCH',
          body: JSON.stringify(values),
        });
      }
      if (lockedDoctorId) {
        const rest = { ...values };
        delete (rest as { doctorId?: string }).doctorId;
        return apiFetch<Patient>(`/doctors/${lockedDoctorId}/patients`, {
          method: 'POST',
          body: JSON.stringify(rest),
        });
      }
      return apiFetch<Patient>('/patients', {
        method: 'POST',
        body: JSON.stringify(values),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
      void queryClient.invalidateQueries({ queryKey: ['doctor-patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      toast.success(
        isEditing
          ? 'Patient updated successfully'
          : 'Patient added successfully'
      );
      onClose();
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError ? err.message : 'Failed to save patient';
      toast.error(msg);
    },
  });

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Patient Record' : 'Add New Patient'}
      subtitle={
        lockedDoctorName
          ? `Assigning patient under ${lockedDoctorName}`
          : 'Enter clinical details and assign a supervising doctor.'
      }
      maxWidthClass="max-w-xl"
    >
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Patient Name *
            </label>
            <input
              type="text"
              placeholder="Eleanor Vance"
              {...register('name')}
              className={inputClass}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Age *
            </label>
            <input type="number" min={0} max={130} {...register('age')} className={inputClass} />
            {errors.age && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.age.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Gender *
            </label>
            <select {...register('gender')} className={inputClass}>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Condition *
            </label>
            <select {...register('condition')} className={inputClass}>
              <option value="Stable">Stable</option>
              <option value="Recovering">Recovering</option>
              <option value="Observation">Observation</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Visit Date *
            </label>
            <input type="date" {...register('visitDate')} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Phone *
            </label>
            <input
              type="text"
              placeholder="+1 (555) 412-9012"
              {...register('phone')}
              className={inputClass}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Email (Optional)
            </label>
            <input
              type="email"
              placeholder="eleanor@example.com"
              {...register('email')}
              className={inputClass}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        {!lockedDoctorId && (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Assigned Doctor *
            </label>
            <select {...register('doctorId')} className={inputClass}>
              <option value="">Select a doctor...</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization})
                </option>
              ))}
            </select>
            {errors.doctorId && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.doctorId.message}
              </p>
            )}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
            Diagnosis *
          </label>
          <input
            type="text"
            placeholder="Hypertension Follow-up"
            {...register('diagnosis')}
            className={inputClass}
          />
          {errors.diagnosis && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.diagnosis.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
            Clinical Notes
          </label>
          <textarea
            rows={2}
            placeholder="Optional observation or medication notes..."
            {...register('notes')}
            className="w-full rounded-lg border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4 dark:border-[#1F2937]">
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="h-10 rounded-lg border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 dark:border-[#1F2937] dark:bg-slate-800 dark:text-[#F8FAFC] dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="h-10 rounded-lg bg-[#0D9488] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60"
          >
            {mutation.isPending
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Add Patient'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
