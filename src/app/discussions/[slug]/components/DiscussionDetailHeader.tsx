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
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import type { DiscussionTemp } from "@/types/threads";

interface DiscussionDetailHeaderProps {
  discussion: DiscussionTemp;
  user: { id: string } | null;
  isDeleting: boolean;
  onDeleteClick: () => void;
}

export default function DiscussionDetailHeader({
  discussion,
  user,
  isDeleting,
  onDeleteClick,
}: DiscussionDetailHeaderProps) {
  const isAuthor = Boolean(user && discussion && user.id === discussion.authorId);

  return (
    <section className="px-4 py-6 md:px-8 lg:px-12 lg:py-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/discussions" legacyBehavior passHref><ButtonLink variant="secondary" leadingIcon={RiArrowLeftSLine}>All discussions</ButtonLink></Link>
          {isAuthor && (
            <>
              <Link href={"/discussions/new?edit=" + discussion.id} legacyBehavior passHref><ButtonLink variant="secondary" leadingIcon={RiEdit2Line}>Edit</ButtonLink></Link>
              <Button variant="danger" size="small" leadingIcon={RiDeleteBinLine} disabled={isDeleting} onClick={onDeleteClick}>
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </>
          )}
        </div>

        <div className="w-full">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {Boolean(discussion.isPinned) && (
              <RiPushpinFill aria-label="Pinned" className="size-4 text-text-primary" />
            )}
            {Boolean(discussion.isLocked) && (
              <RiLockLine aria-label="Locked" className="size-4 text-text-primary" />
            )}
            <Chip color="purple" variant="caption">{discussion.category}</Chip>
          </div>
          <h1 className="max-w-4xl text-title-1-semibold text-text-primary sm:text-display-4-semibold">
            {discussion.title}
          </h1>
        </div>
      </div>
    </section>
  );
}
