/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import {
  RiChat3Line,
  RiEyeLine,
  RiLockLine,
  RiPushpinFill,
  RiTimeLine,
} from "@remixicon/react";
import VoteButtons from "@/components/reusable/VoteButtons";
import { createCleanExcerpt } from "@/utils/textUtils";
import { trackDiscussionView } from "@/utils/discussionSEOTracking";

interface Discussion {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  authorId: string | null;
  author?: string;
  avatar?: string;
  category: string;
  tags: string[];
  replies: number;
  views: number;
  upvotes: number;
  downvotes: number;
  userVote?: "up" | "down" | null;
  isLocked: boolean;
  isPinned: boolean;
  isBlogPost: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastActivity: Date;
  embeddedChart?: any; // For image thumbnails extracted from content
}

interface DiscussionCardProps {
  discussion: Discussion;
  onVoteSuccess?: (discussionId: string, newUpvotes: number, newDownvotes: number) => void;
}

const formatTimeAgo = (date: Date) => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffInSeconds < 60) return "now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString();
};

const formatCompactNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
};

const getContentFreshnessIndicator = (lastActivity: Date, replies: number) => {
  const now = new Date();
  const daysSinceActivity = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
  if (daysSinceActivity <= 7 || (daysSinceActivity <= 30 && replies >= 5)) {
    return { status: "fresh", color: "bg-state-success-base", text: "Active" };
  }
  if (daysSinceActivity <= 30) {
    return { status: "recent", color: "bg-accent-500", text: "Recent" };
  }
  if (replies >= 15) {
    return { status: "popular", color: "bg-[var(--color-brand-pink-strong)]", text: "Popular" };
  }
  return { status: "older", color: "bg-text-tertiary", text: "Archive" };
};

const handleDiscussionClick = (discussion: Discussion) => {
  trackDiscussionView({
    id: discussion.id,
    slug: discussion.slug,
    title: discussion.title,
    category: discussion.category,
    referrer: document.referrer,
  });
};

export default function DiscussionCard({ discussion, onVoteSuccess }: DiscussionCardProps) {
  const href = "/discussions/" + (discussion.slug || discussion.id);
  const thumbnailImage =
    discussion.embeddedChart?.chartType === "image" ? discussion.embeddedChart.imageUrl : null;
  const freshness = getContentFreshnessIndicator(discussion.lastActivity, discussion.replies);
  const extraTags = discussion.tags.length - 3;

  const handleVote = (newUpvotes: number, newDownvotes: number) => {
    onVoteSuccess?.(discussion.id, newUpvotes, newDownvotes);
  };

  return (
    <article className="group relative p-4 transition-colors hover:bg-background-secondary-hover md:p-6">
      <span
        aria-hidden="true"
        className="absolute start-0 top-4 h-6 w-1 rounded-full bg-accent-500 md:top-6 md:h-8"
      />
      <div className="ps-3 md:ps-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:gap-4">
          {thumbnailImage && (
            <Link href={href} className="shrink-0 md:order-2">
              <img
                src={thumbnailImage}
                alt={"Thumbnail image for discussion: " + discussion.title}
                loading="lazy"
                className="h-32 w-full rounded-xl border border-separator-border object-cover transition-opacity hover:opacity-90 md:size-24"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </Link>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2">
              {Boolean(discussion.isPinned) && (
                <RiPushpinFill aria-label="Pinned" className="mt-1 size-4 shrink-0 text-text-primary" />
              )}
              {Boolean(discussion.isLocked) && (
                <RiLockLine aria-label="Locked" className="mt-1 size-4 shrink-0 text-text-primary" />
              )}
              <Link href={href} className="min-w-0 flex-1" onClick={() => handleDiscussionClick(discussion)}>
                <h3 className="text-body-semibold text-text-primary lg:text-title-3-semibold">
                  {discussion.title}
                </h3>
              </Link>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular text-text-secondary">
              <span className="text-caption-1-medium">{discussion.author}</span>
              <span className="flex items-center gap-1.5">
                <span
                  className={"size-2 rounded-full " + freshness.color}
                  title={"Content " + freshness.text}
                />
                <span className="max-w-40 truncate rounded-full border border-border-button-default bg-background-primary-default px-2 py-0.5 text-caption-1-medium text-text-primary">
                  {discussion.category}
                </span>
              </span>
              <span className="hidden md:inline">{formatTimeAgo(discussion.createdAt)}</span>
            </div>

            <p className="mt-2 line-clamp-2 text-body-2-regular text-text-secondary lg:line-clamp-3">
              {createCleanExcerpt(discussion.content || discussion.excerpt, 150)}
            </p>

            {discussion.tags.length > 0 && (
              <div className="mt-3 hidden flex-wrap gap-1.5 md:flex">
                {discussion.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-background-secondary-default px-2 py-0.5 text-caption-1-medium text-text-secondary"
                  >
                    #{tag}
                  </span>
                ))}
                {extraTags > 0 && (
                  <span className="rounded-full border border-border-button-default px-2 py-0.5 text-caption-1-medium text-text-secondary">
                    +{extraTags}
                  </span>
                )}
              </div>
            )}

            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption-1-regular text-text-tertiary">
                <span className="flex items-center gap-1">
                  <RiChat3Line aria-hidden="true" className="size-4" />
                  <span>
                    {formatCompactNumber(discussion.replies)}
                    <span className="hidden md:inline"> replies</span>
                  </span>
                </span>
                <span className="hidden items-center gap-1 sm:flex">
                  <RiEyeLine aria-hidden="true" className="size-4" />
                  <span>
                    {formatCompactNumber(discussion.views)}
                    <span className="hidden md:inline"> views</span>
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <RiTimeLine aria-hidden="true" className="size-4" />
                  <span>{formatTimeAgo(discussion.lastActivity)}</span>
                </span>
              </div>
              <div className="lg:hidden">
                <VoteButtons
                  id={discussion.id}
                  upvotes={discussion.upvotes}
                  downvotes={discussion.downvotes}
                  userVote={discussion.userVote}
                  type="discussion"
                  useHook={true}
                  layout="horizontal"
                  showCount={true}
                  size="sm"
                  onVoteSuccess={(newUpvotes, newDownvotes) => handleVote(newUpvotes, newDownvotes)}
                />
              </div>
            </div>
          </div>

          <div className="hidden lg:order-3 lg:block">
            <VoteButtons
              id={discussion.id}
              upvotes={discussion.upvotes}
              downvotes={discussion.downvotes}
              userVote={discussion.userVote}
              type="discussion"
              useHook={true}
              layout="vertical"
              showCount={true}
              size="md"
              onVoteSuccess={(newUpvotes, newDownvotes) => handleVote(newUpvotes, newDownvotes)}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
