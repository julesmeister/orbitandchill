/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { Button } from "@/components/base/buttons/button";

interface Thread {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  authorId: string;
  authorName: string;
  preferredAvatar?: string;
  slug?: string;
  isBlogPost: boolean;
  isPublished: boolean;
  isPinned: boolean;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  views: number;
  likes: number;
  comments: number;
  upvotes: number;
  downvotes: number;
  replies: number;
  featuredImage?: string;
  category: string;
  embeddedChart?: any;
  embeddedVideo?: any;
}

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

export default function BulkActionsBar({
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
  // Determine feature status of selected posts
  const selectedThreads = threads.filter(thread => selectedPosts.has(thread.id));
  const featuredCount = selectedThreads.filter(thread => thread.isPinned).length;
  const unfeaturedCount = selectedThreads.filter(thread => !thread.isPinned).length;
  
  // Show "Feature Selected" if there are any unfeatured posts
  // Show "Unfeature Selected" if there are any featured posts
  const showFeatureButton = unfeaturedCount > 0;
  const showUnfeatureButton = featuredCount > 0;

  return (
    <div className="bg-[var(--color-brand-sky)] border border-separator-border p-4 rounded-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="font-medium text-text-primary">
            {selectedCount} post{selectedCount !== 1 ? 's' : ''} selected
          </span>
          <Button
            variant="ghost"
            size="small"
            onClick={onClearSelection}
          >
            Clear selection
          </Button>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="small"
            onClick={onBulkPublish}
          >
            Publish Selected
          </Button>
          <Button
            variant="secondary"
            size="small"
            onClick={onBulkUnpublish}
          >
            Move to Drafts
          </Button>
          {showFeatureButton && (
            <Button
              variant="secondary"
              size="small"
              onClick={onBulkFeature}
            >
              Feature Selected
            </Button>
          )}
          {showUnfeatureButton && (
            <Button
              variant="secondary"
              size="small"
              onClick={onBulkUnfeature}
            >
              Unfeature Selected
            </Button>
          )}
          <Button
            variant="danger"
            size="small"
            onClick={onBulkDelete}
          >
            Delete Selected
          </Button>
        </div>
      </div>
    </div>
  );
}