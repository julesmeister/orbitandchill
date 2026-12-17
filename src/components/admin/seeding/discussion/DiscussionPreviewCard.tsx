/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { RiSparkling2Line } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';

interface DiscussionPreviewCardProps {
  item: any;
  originalLength: number;
  contentLength: number;
  assignedAuthor: string;
  category: string;
  actualReplyCount: number;
}

const DiscussionPreviewCard: React.FC<DiscussionPreviewCardProps> = ({
  item,
  originalLength,
  contentLength,
  assignedAuthor,
  category,
  actualReplyCount,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border bg-background-secondary-default px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <Chip variant="caption" color="lime" className="gap-1">
          <RiSparkling2Line className="size-3.5" aria-hidden />
          AI Generated
        </Chip>
        <span className="text-caption-1-medium text-text-secondary">
          Original: {originalLength || 0} chars → Transformed: {contentLength || 0} chars
        </span>
      </div>
      <div className="text-caption-1-medium text-text-secondary">
        {assignedAuthor} · {category} · {actualReplyCount || 0} replies
      </div>
    </div>
  );
};

export default React.memo(DiscussionPreviewCard);
