/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiArrowDownLine, RiArrowUpLine, RiChat3Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import React, { memo, useState } from 'react';
import { formatReplyDate } from './utils';
import { SeedingCard } from '../seedingUi';

interface Reply {
  id: string;
  content: string;
  authorName: string;
  authorId: string;
  avatar: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  parentId?: string;
}

interface ExistingRepliesProps {
  selectedDiscussion: any;
  replies: Reply[];
  loadingReplies: boolean;
}

const COLLAPSED_COUNT = 3;

export default function ExistingReplies({
  selectedDiscussion,
  replies,
  loadingReplies
}: ExistingRepliesProps) {
  const [expandedReplies, setExpandedReplies] = useState(false);

  if (!selectedDiscussion) return null;

  return (
    <SeedingCard
      title={`Existing Replies (${replies.length})`}
      actions={
        replies.length > COLLAPSED_COUNT ? (
          <Button
            variant="ghost"
            size="small"
            onClick={() => setExpandedReplies(!expandedReplies)}
            aria-expanded={expandedReplies}
          >
            {expandedReplies ? 'Show Less' : 'Show All'}
          </Button>
        ) : undefined
      }
    >
      {loadingReplies ? (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading replies">
          {Array.from({ length: COLLAPSED_COUNT }, (_, i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton shape="circle" className="size-8 shrink-0" />
              <SkeletonText lines={2} />
            </div>
          ))}
        </div>
      ) : replies.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <RiChat3Line className="size-12 text-foreground-icon-quaternary" aria-hidden />
          <p className="text-body-regular text-text-tertiary">No replies yet</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {(expandedReplies ? replies : replies.slice(0, COLLAPSED_COUNT)).map((reply) => (
            <ExistingReplyCard key={reply.id} reply={reply} />
          ))}
          {!expandedReplies && replies.length > COLLAPSED_COUNT && (
            <p className="py-1 text-center text-body-2-regular text-text-tertiary">
              ... and {replies.length - COLLAPSED_COUNT} more replies
            </p>
          )}
        </div>
      )}
    </SeedingCard>
  );
}

const ExistingReplyCard = memo(function ExistingReplyCard({ reply }: { reply: Reply }) {
  const showAvatar = reply.avatar && (reply.avatar.startsWith('/avatars/') || reply.avatar.startsWith('http'));
  
  return (
    <article className="flex items-start gap-3 rounded-2xl border border-separator-border bg-background-secondary-default p-4">
      {showAvatar ? (
        <img
          src={reply.avatar}
          alt={`${reply.authorName}'s avatar`}
          className="size-8 shrink-0 rounded-full border border-separator-border object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
      ) : null}
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-body-2-semibold text-text-secondary ${showAvatar ? 'hidden' : ''}`}
        aria-hidden
      >
        {reply.avatar && !showAvatar ? reply.avatar : (reply.authorName ? reply.authorName.charAt(0) : 'A')}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2 text-caption-1-medium text-text-tertiary">
          <span className="text-body-medium text-text-primary">{reply.authorName}</span>
          <span aria-hidden>·</span>
          <span>{formatReplyDate(reply.createdAt)}</span>
          {reply.parentId && <Chip variant="caption" color="blue">reply</Chip>}
        </div>
        <p className="text-body-2-regular text-text-secondary">{reply.content}</p>
        <div className="flex items-center gap-3 text-caption-1-medium text-text-tertiary">
          <span className="inline-flex items-center gap-0.5">
            <RiArrowUpLine className="size-3.5" aria-hidden />
            <span className="sr-only">Upvotes</span>
            {reply.upvotes || 0}
          </span>
          <span className="inline-flex items-center gap-0.5">
            <RiArrowDownLine className="size-3.5" aria-hidden />
            <span className="sr-only">Downvotes</span>
            {reply.downvotes || 0}
          </span>
        </div>
      </div>
    </article>
  );
});
