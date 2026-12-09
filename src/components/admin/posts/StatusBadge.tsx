/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

interface StatusBadgeProps {
  type: 'featured' | 'blog' | 'forum' | 'published' | 'draft';
  children: React.ReactNode;
}

const badgeStyles = {
  featured: 'bg-[var(--color-brand-pink)] text-text-primary border border-separator-border',
  blog: 'bg-[var(--color-brand-sky)] text-text-primary border border-separator-border',
  forum: 'bg-[var(--color-brand-green)] text-text-primary border border-separator-border',
  published: 'bg-[var(--color-brand-green)] text-text-primary border border-separator-border',
  draft: 'bg-[var(--color-brand-yellow)] text-text-primary border border-separator-border'
};

export default function StatusBadge({ type, children }: StatusBadgeProps) {
  return (
    <span className={`px-2 py-1 text-xs font-medium ${badgeStyles[type]}`}>
      {children}
    </span>
  );
}