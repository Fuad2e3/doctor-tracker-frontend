'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { ApiError, apiFetch } from '@/lib/api';
import { useToast } from '@/providers/AppProviders';
import type { Doctor } from '@/types';

const doctorSchema = z.object({
  name: z.string().trim().min(2, 'Doctor name is required').max(120),
  specialization: z.string().trim().min(2, 'Specialization is required').max(100),
  hospital: z.string().trim().min(2, 'Hospital name is required').max(150),
  phone: z.string().trim().min(6, 'Valid phone number is required').max(30),
  email: z.string().trim().email('Valid email address is required'),
});

type DoctorFormValues = z.infer<typeof doctorSchema>;

const SPECIALIZATION_SUGGESTIONS = [
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
  'Oncology',
  'Endocrinology',
  'Internal Medicine',
];

interface DoctorFormModalProps {
  open: boolean;
  onClose: () => void;
  doctor?: Doctor | null;
}

export function DoctorFormModal({ open, onClose, doctor }: DoctorFormModalProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isEditing = Boolean(doctor);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: '',
      specialization: '',
      hospital: '',
      phone: '',
      email: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: doctor?.name ?? '',
        specialization: doctor?.specialization ?? '',
        hospital: doctor?.hospital ?? '',
        phone: doctor?.phone ?? '',
        email: doctor?.email ?? '',
      });
    }
  }, [open, doctor, reset]);

  const mutation = useMutation({
    mutationFn: (values: DoctorFormValues) =>
      isEditing && doctor
        ? apiFetch<Doctor>(`/doctors/${doctor._id}`, {
            method: 'PATCH',
            body: JSON.stringify(values),
          })
        : apiFetch<Doctor>('/doctors', {
            method: 'POST',
            body: JSON.stringify(values),
          }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['doctors'] });
      void queryClient.invalidateQueries({ queryKey: ['doctors-meta'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      toast.success(
        isEditing ? 'Doctor updated successfully' : 'Doctor added successfully'
      );
      onClose();
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError ? err.message : 'Failed to save doctor';
      toast.error(msg);
    },
  });

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Doctor' : 'Add New Doctor'}
      subtitle={
        isEditing
          ? 'Update doctor profile details and clinic information.'
          : 'Register a new medical specialist to the portal.'
      }
    >
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="space-y-4"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="Dr. Sarah Jenkins"
            {...register('name')}
            className={inputClass}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Specialization *
            </label>
            <input
              type="text"
              list="specialization-options"
              placeholder="Cardiology"
              {...register('specialization')}
              className={inputClass}
            />
            <datalist id="specialization-options">
              {SPECIALIZATION_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            {errors.specialization && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.specialization.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Hospital *
            </label>
            <input
              type="text"
              placeholder="Metro General Hospital"
              {...register('hospital')}
              className={inputClass}
            />
            {errors.hospital && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.hospital.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
              Phone *
            </label>
            <input
              type="text"
              placeholder="+1 (555) 234-8910"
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
              Email *
            </label>
            <input
              type="email"
              placeholder="sarah.jenkins@metro.org"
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
                : 'Create Doctor'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
