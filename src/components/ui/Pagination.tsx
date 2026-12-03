'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';
import type { PaginationMeta } from '@/types';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  compact?: boolean;
}

export function Pagination({
  pagination,
  onPageChange,
  onLimitChange,
  compact = false,
}: PaginationProps) {
  const { page, limit, total, totalPages } = pagination;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxButtons = compact ? 3 : 5;
    let startPage = Math.max(1, page - Math.floor(maxButtons / 2));
    const endPage = Math.min(totalPages, startPage + maxButtons - 1);
    startPage = Math.max(1, endPage - maxButtons + 1);

    for (let i = startPage; i <= endPage; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  if (total === 0) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-[#E2E8F0] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-[#1F2937]">
      <div className="flex items-center gap-3 text-sm text-[#64748B] dark:text-[#94A3B8]">
        <span className="tabular-nums">
          Showing <strong className="font-medium text-[#0F172A] dark:text-white">{start}</strong>–
          <strong className="font-medium text-[#0F172A] dark:text-white">{end}</strong> of{' '}
          <strong className="font-medium text-[#0F172A] dark:text-white">{total}</strong>
        </span>
        {onLimitChange && !compact && (
          <select
            aria-label="Rows per page"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-2 text-xs font-medium text-[#0F172A] focus:border-[#0D9488] focus:outline-none dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
          {!compact && <span>Prev</span>}
        </button>

        {getPageNumbers().map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            aria-current={num === page ? 'page' : undefined}
            className={`h-9 min-w-[36px] rounded-lg px-2.5 text-sm font-medium tabular-nums transition-colors ${
              num === page
                ? 'bg-[#0D9488] text-white'
                : 'border border-transparent text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-[#F8FAFC] dark:hover:bg-slate-800"
        >
          {!compact && <span>Next</span>}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
