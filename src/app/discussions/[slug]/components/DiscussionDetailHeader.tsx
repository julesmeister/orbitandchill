/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import {
  RiArrowLeftSLine,
  RiDeleteBinLine,
  RiEdit2Line,
  RiLockLine,
  RiPushpinFill,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { getCategoryColor, getCategoryTextColor } from "../utils";

interface DiscussionDetailHeaderProps {
  discussion: any;
  user: any;
  isDeleting: boolean;
  onDeleteClick: () => void;
}

const secondaryLink =
  "inline-flex h-9 items-center gap-2 rounded-xl border border-border-button-default bg-background-primary-default px-3 text-body-medium whitespace-nowrap text-text-primary shadow-xs transition-colors hover:bg-background-secondary-hover";

export default function DiscussionDetailHeader({
  discussion,
  user,
  isDeleting,
  onDeleteClick,
}: DiscussionDetailHeaderProps) {
  const isAuthor = Boolean(user && discussion && user.id === discussion.authorId);

  return (
    <section className="px-4 py-4 md:px-8 lg:px-12">
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/discussions" className={secondaryLink}>
            <RiArrowLeftSLine aria-hidden="true" className="size-4 shrink-0" />
            <span className="hidden sm:inline">Back to Discussions</span>
            <span className="sm:hidden">Back</span>
          </Link>
          {isAuthor && (
            <>
              <Link href={"/discussions/new?edit=" + discussion.id} className={secondaryLink}>
                <RiEdit2Line aria-hidden="true" className="size-4 shrink-0" />
                <span className="hidden sm:inline">Edit</span>
              </Link>
              <Button variant="danger" size="small" leadingIcon={RiDeleteBinLine} disabled={isDeleting} onClick={onDeleteClick}>
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </>
          )}
        </div>

        <div className="w-full md:text-right">
          <div className="mb-2 flex items-center gap-2 md:justify-end">
            {Boolean(discussion.isPinned) && (
              <RiPushpinFill aria-label="Pinned" className="size-4 text-text-primary" />
            )}
            {Boolean(discussion.isLocked) && (
              <RiLockLine aria-label="Locked" className="size-4 text-text-primary" />
            )}
            <span
              className="rounded-full border border-border-button-default px-3 py-1 text-caption-1-medium"
              style={{
                backgroundColor: getCategoryColor(discussion.category),
                color: getCategoryTextColor(discussion.category),
              }}
            >
              {discussion.category}
            </span>
          </div>
          <h1 className="mb-2 text-title-1-semibold text-text-primary sm:text-display-4-semibold md:ml-auto md:max-w-md md:text-right">
            {discussion.title}
          </h1>
        </div>
      </div>
    </section>
  );
}
