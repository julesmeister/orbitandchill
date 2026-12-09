/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

interface StatusBadgeProps {
  type: 'featured' | 'blog' | 'forum' | 'published' | 'draft';
  children: React.ReactNode;
}

const badgeStyles = {
  featured: 'bg-[#ff91e9] text-text-primary border border-separator-border',
  blog: 'bg-[#6bdbff] text-text-primary border border-separator-border',
  forum: 'bg-[#51bd94] text-text-primary border border-separator-border',
  published: 'bg-[#51bd94] text-text-primary border border-separator-border',
  draft: 'bg-[#f2e356] text-text-primary border border-separator-border'
};

export default function StatusBadge({ type, children }: StatusBadgeProps) {
  return (
    <span className={`px-2 py-1 text-xs font-medium ${badgeStyles[type]}`}>
      {children}
    </span>
  );
}