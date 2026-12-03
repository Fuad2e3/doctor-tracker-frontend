export type PatientCondition = 'Stable' | 'Recovering' | 'Observation' | 'Critical';
export type PatientGender = 'Male' | 'Female' | 'Other';
export type AnalyticsRange = '7d' | '30d' | '90d' | '1y' | 'all';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  createdAt?: string;
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorSummary {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
}

export interface Patient {
  _id: string;
  name: string;
  age: number;
  gender: PatientGender;
  phone: string;
  email?: string;
  condition: PatientCondition;
  diagnosis: string;
  notes?: string;
  visitDate: string;
  doctorId: string | DoctorSummary;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface DoctorPatientsResponse extends PaginatedResponse<Patient> {
  doctor: Doctor;
}

export interface DoctorsMeta {
  specializations: string[];
  hospitals: string[];
  doctors: DoctorSummary[];
}

export interface DashboardAnalytics {
  range: AnalyticsRange;
  summary: {
    totalDoctors: number;
    totalPatients: number;
    avgPatientsPerDoctor: number;
    criticalPatients: number;
    newPatientsInRange: number;
    newDoctorsInRange: number;
  };
  patientsPerDoctor: Array<{
    doctorId: string;
    name: string;
    shortName: string;
    specialization: string;
    hospital: string;
    patientCount: number;
  }>;
  dateBasedStats: Array<{
    date: string;
    label: string;
    patients: number;
    doctors: number;
  }>;
  conditionBreakdown: Array<{
    condition: PatientCondition;
    count: number;
    percentage: number;
  }>;
  specializationBreakdown: Array<{
    specialization: string;
    doctorCount: number;
    patientCount: number;
  }>;
  recentPatients: Patient[];
}
