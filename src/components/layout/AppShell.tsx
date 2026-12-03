'use client';

import {
  Activity,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Stethoscope,
  Sun,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useAuth, useTheme } from '@/providers/AppProviders';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope },
  { href: '/patients', label: 'Patients', icon: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  const initials = (user?.name || 'Admin User')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5 dark:bg-[#111827]">
      <div>
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm">
            <Activity className="h-5 w-5" />
          </span>
          <span className="text-[17px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            Doctor Tracker
          </span>
        </Link>

        <nav aria-label="Main navigation" className="mt-8 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                  isActive
                    ? 'bg-[#F0FDFA] text-[#0D9488] dark:bg-[#042F2E] dark:text-[#14B8A6]'
                    : 'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800/70 dark:hover:text-[#F8FAFC]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#E2E8F0] pt-4 dark:border-[#1F2937]">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-10 w-full items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#0F172A] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
        >
          <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          {theme === 'dark' ? (
            <Moon className="h-4 w-4 text-[#14B8A6]" />
          ) : (
            <Sun className="h-4 w-4 text-[#0D9488]" />
          )}
        </button>

        <div className="flex items-center justify-between gap-2 rounded-xl px-1.5 py-1.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-[#0F172A] dark:bg-slate-800 dark:text-slate-200">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {user?.name || (isLoading ? 'Loading...' : 'Admin User')}
              </p>
              <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                {user?.email || 'admin@doctortracker.io'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-[#94A3B8] dark:hover:bg-red-950/60 dark:hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] border-r border-[#E2E8F0] md:block dark:border-[#1F2937]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur md:hidden dark:border-[#1F2937] dark:bg-[#111827]/95">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#0F172A] dark:border-[#1F2937] dark:text-[#F8FAFC]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D9488] text-white">
              <Activity className="h-4 w-4" />
            </span>
            <span className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Doctor Tracker
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#0F172A] dark:border-[#1F2937] dark:text-[#F8FAFC]"
        >
          {theme === 'dark' ? (
            <Moon className="h-4 w-4 text-[#14B8A6]" />
          ) : (
            <Sun className="h-4 w-4 text-[#0D9488]" />
          )}
        </button>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#E2E8F0] bg-white shadow-2xl dark:border-[#1F2937] dark:bg-[#111827]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] hover:bg-slate-100 dark:text-[#94A3B8] dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="md:pl-[240px]">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
