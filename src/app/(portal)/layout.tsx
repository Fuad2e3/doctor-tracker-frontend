'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/providers/AppProviders';

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#0D9488] border-t-transparent" />
          <p className="text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">
            Verifying clinical session...
          </p>
        </div>
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
