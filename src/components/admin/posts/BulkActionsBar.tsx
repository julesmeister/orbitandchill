/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo, useMemo } from 'react';
import {
  RiCloseLine,
  RiDeleteBinLine,
  RiDraftLine,
  RiSendPlaneLine,
  RiStarLine,
  RiStarOffLine,
} from '@remixicon/react';
import { Button } from "@/components/base/buttons/button";
import { Counter } from '@/components/base/badges/counter';
import type { Thread } from './types';

interface BulkActionsBarProps {
  selectedCount: number;
  selectedPosts: Set<string>;
  threads: Thread[];
  onClearSelection: () => void;
  onBulkPublish: () => void;
  onBulkUnpublish: () => void;
  onBulkFeature: () => void;
  onBulkUnfeature: () => void;
  onBulkDelete: () => void;
}

function BulkActionsBar({
  selectedCount,
  selectedPosts,
  threads,
  onClearSelection,
  onBulkPublish,
  onBulkUnpublish,
  onBulkFeature,
  onBulkUnfeature,
  onBulkDelete
}: BulkActionsBarProps) {
  // "Feature" shows when any selected post is unfeatured, "Unfeature" when any is featured
  const { showFeatureButton, showUnfeatureButton } = useMemo(() => {
    let featured = 0;
    let unfeatured = 0;
    for (const thread of threads) {
      if (!selectedPosts.has(thread.id)) continue;
      if (thread.isPinned) featured++;
      else unfeatured++;
    }
    return { showFeatureButton: unfeatured > 0, showUnfeatureButton: featured > 0 };
  }, [threads, selectedPosts]);

  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-secondary-default p-3 md:flex-row md:items-center md:justify-between md:p-4"
    >
      <div className="flex items-center gap-2">
        <Counter color="primary">{selectedCount}</Counter>
        <span className="text-body-medium text-text-primary">
          post{selectedCount !== 1 ? 's' : ''} selected
        </span>
        <Button variant="secondary" size="xs" leadingIcon={RiCloseLine} onClick={onClearSelection}>
          Clear selection
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="small" leadingIcon={RiSendPlaneLine} onClick={onBulkPublish}>
          Publish Selected
        </Button>
        <Button variant="secondary" size="small" leadingIcon={RiDraftLine} onClick={onBulkUnpublish}>
          Move to Drafts
        </Button>
        {showFeatureButton && (
          <Button variant="secondary" size="small" leadingIcon={RiStarLine} onClick={onBulkFeature}>
            Feature Selected
          </Button>
        )}
        {showUnfeatureButton && (
          <Button variant="secondary" size="small" leadingIcon={RiStarOffLine} onClick={onBulkUnfeature}>
            Unfeature Selected
          </Button>
        )}
        <Button variant="danger" size="small" leadingIcon={RiDeleteBinLine} onClick={onBulkDelete}>
          Delete Selected
        </Button>
      </div>
    </div>
  );
}

export default memo(BulkActionsBar);
