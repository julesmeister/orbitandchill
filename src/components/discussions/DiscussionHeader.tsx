import Link from "next/link";
import {
  RiArrowDownLine,
  RiArrowLeftSLine,
  RiArrowUpLine,
  RiChat3Line,
  RiEyeLine,
  RiLockLine,
  RiPushpinFill,
} from "@remixicon/react";
import { DiscussionTemp } from "../../types/threads";

interface DiscussionHeaderProps {
  discussion: DiscussionTemp;
}

export default function DiscussionHeader({ discussion }: DiscussionHeaderProps) {
  return (
    <div className="border-b border-separator-border bg-background-primary-default">
      <div className="px-4 py-6 md:px-8">
        <div className="flex items-start justify-between gap-4">
          <Link
            href="/discussions"
            title="Back to Discussions"
            aria-label="Back to Discussions"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-text-primary text-text-white transition-opacity hover:opacity-80"
          >
            <RiArrowLeftSLine aria-hidden="true" className="size-5" />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-2">
              {discussion.isPinned && (
                <RiPushpinFill aria-label="Pinned" className="size-5 shrink-0 text-text-tertiary" />
              )}
              {discussion.isLocked && (
                <RiLockLine aria-label="Locked" className="size-5 shrink-0 text-text-tertiary" />
              )}
              <h1 className="text-title-1-semibold text-text-primary">{discussion.title}</h1>
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-2-regular text-text-secondary">
              <span className="text-body-2-medium text-text-primary">{discussion.author}</span>
              <span className="rounded-full bg-background-secondary-default px-2 py-0.5 text-caption-1-medium text-text-secondary">
                {discussion.category}
              </span>
              <span>{discussion.lastActivity}</span>
              <span className="flex items-center gap-1">
                <RiChat3Line aria-hidden="true" className="size-4" />
                {discussion.replies}
              </span>
              <span className="flex items-center gap-1">
                <RiEyeLine aria-hidden="true" className="size-4" />
                {discussion.views}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {discussion.tags.map((tag, index) => (
                <span
                  key={index}
                  className="rounded-full bg-background-secondary-default px-2 py-0.5 text-caption-1-medium text-text-secondary"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              aria-label="Upvote"
              className="rounded-lg p-2 text-text-tertiary transition-colors hover:bg-background-secondary-hover hover:text-accent-600"
            >
              <RiArrowUpLine aria-hidden="true" className="size-5" />
            </button>
            <span className="text-body-medium text-text-primary">{discussion.upvotes}</span>
            <button
              type="button"
              aria-label="Downvote"
              className="rounded-lg p-2 text-text-tertiary transition-colors hover:bg-background-secondary-hover hover:text-text-error-primary"
            >
              <RiArrowDownLine aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
