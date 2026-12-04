import React from 'react';

const AVATAR_TONES = [
  'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/90 dark:text-teal-300 dark:border-teal-800',
  'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/90 dark:text-sky-300 dark:border-sky-800',
  'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/90 dark:text-indigo-300 dark:border-indigo-800',
  'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/90 dark:text-emerald-300 dark:border-emerald-800',
  'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/90 dark:text-amber-300 dark:border-amber-800',
] as const;

function getInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash % AVATAR_TONES.length;
}

export const InitialAvatar = React.memo(function InitialAvatar({
  name,
  size = 'md',
}: {
  name: string;
  size?: 'sm' | 'md';
}) {
  const tone = AVATAR_TONES[getToneIndex(name)];
  const sizeClass = size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-9 w-9 text-xs';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-semibold ${sizeClass} ${tone}`}
    >
      {getInitials(name)}
    </span>
  );
});
