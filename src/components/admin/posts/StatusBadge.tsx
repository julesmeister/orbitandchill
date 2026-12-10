/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from 'react';
import { Chip } from '@/components/base/badges/chip';
import type { ChipColor } from '@/components/base/badges/chip';

interface StatusBadgeProps {
  type: 'featured' | 'blog' | 'forum' | 'published' | 'draft';
  children: React.ReactNode;
}

const BADGE_COLORS: Record<StatusBadgeProps['type'], ChipColor> = {
  featured: 'purple',
  blog: 'blue',
  forum: 'cyan',
  published: 'lime',
  draft: 'yellow'
};

function StatusBadge({ type, children }: StatusBadgeProps) {
  return (
    <Chip variant="caption" color={BADGE_COLORS[type]} className="gap-1">
      {children}
    </Chip>
  );
}

export default memo(StatusBadge);
