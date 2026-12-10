/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiArrowDownLine, RiArrowUpLine, RiDeleteBinLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import React from 'react';
import { Callout } from '../seedingUi';
import { StanceChip, TooltipChip } from '../thread/threadUi';

interface ReplyCardProps {
  reply: any;
  index: number;
  replyIdx: number;
  isEditing: boolean;
  editContent: string;
  onStartEdit: (discussionIndex: number, replyIndex: number, content: string) => void;
  onSaveEdit: (discussionIndex: number, replyId: string) => void;
  onCancelEdit: () => void;
  onSetEditContent: (content: string) => void;
  onDeleteReply: (discussionIndex: number, replyId: string) => void;
  /** Harness stance of a generated reply, shown as a chip. */
  stance?: string;
  /** Critic findings the harness could not fully fix; shown as a warning chip with a tooltip. */
  qualityIssues?: string[];
}

const formatTimestamp = (timestamp: string) => {
  if (!timestamp) return 'Unknown time';

  // Already human formatted ("2h ago", "Mon at 3pm")
  if (timestamp.includes('ago') || timestamp.includes('at ')) {
    return timestamp;
  }

  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return timestamp;

    const now = new Date();
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);
    const diffInHours = diffInMinutes / 60;
    const diffInDays = diffInHours / 24;

    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60) return `${Math.floor(diffInMinutes)}m ago`;
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    if (diffInDays < 7) {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  } catch (error) {
    return timestamp;
  }
};

const ReplyCard: React.FC<ReplyCardProps> = ({
  reply,
  index,
  replyIdx,
  isEditing,
  editContent,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onSetEditContent,
  onDeleteReply,
  stance,
  qualityIssues,
}) => {
  const isExistingReply = reply.isFromDatabase || (reply.timestamp && !reply.scheduledDelay && !reply.aiGenerated);
  const scheduledHours = reply.scheduledDelay ? Math.round(reply.scheduledDelay / 60) : 0;
  const scheduledDate = reply.createdAt ? new Date(reply.createdAt) : new Date();
  const avatarSrc = reply.avatar || reply.authorAvatar;

  return (
    <article className="relative flex items-start gap-3 rounded-xl border border-border-button-default bg-background-primary-default p-4 transition-colors hover:border-border-button-hover">
      {avatarSrc ? (
        <img
          src={avatarSrc}
          alt={`${reply.authorName}'s avatar`}
          className="size-8 shrink-0 rounded-full border border-separator-border object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
      ) : null}
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-50 text-body-2-semibold text-accent-600 ${avatarSrc ? 'hidden' : ''}`}
        aria-hidden
      >
        {reply.authorName ? reply.authorName.charAt(0) : 'A'}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pe-10">
        <div className="text-body-medium text-text-primary">{reply.authorName}</div>

        {isEditing ? (
          <div className="flex flex-col gap-1">
            <div
              contentEditable
              suppressContentEditableWarning={true}
              role="textbox"
              aria-multiline="true"
              aria-label={`Edit reply by ${reply.authorName}`}
              className="min-h-5 whitespace-pre-wrap rounded-md bg-background-tertiary-default px-1.5 py-1 text-body-2-regular text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              onInput={(e) => onSetEditContent(e.currentTarget.textContent || '')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  e.preventDefault();
                  onSaveEdit(index, reply.id);
                }
                if (e.key === 'Escape') {
                  e.preventDefault();
                  onCancelEdit();
                }
              }}
              onBlur={() => {
                if (editContent.trim() && editContent !== reply.content) {
                  onSaveEdit(index, reply.id);
                } else {
                  onCancelEdit();
                }
              }}
              ref={(el) => {
                if (el && isEditing) {
                  el.textContent = editContent;
                  el.focus();
                  const range = document.createRange();
                  const sel = window.getSelection();
                  range.selectNodeContents(el);
                  range.collapse(false);
                  sel?.removeAllRanges();
                  sel?.addRange(range);
                }
              }}
            />
            <div className="text-caption-1-regular text-text-tertiary">
              Ctrl+Enter to save, Esc to cancel, or click outside to auto-save
            </div>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            className="cursor-pointer rounded-md px-1 py-0.5 text-body-2-regular text-text-secondary transition-colors outline-none hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            onClick={() => onStartEdit(index, replyIdx, reply.content)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onStartEdit(index, replyIdx, reply.content);
              }
            }}
            title="Click to edit this reply"
          >
            {reply.content}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 text-caption-1-medium text-text-tertiary">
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
          {reply.addingValue && <span className="italic">{reply.addingValue}</span>}
          {isExistingReply ? (
            <Chip variant="caption" color="blue">
              From Database · {formatTimestamp(reply.timestamp || reply.createdAt)}
            </Chip>
          ) : (
            <Chip variant="caption" color="lime">AI Generated</Chip>
          )}
          <StanceChip stance={stance} />
          {qualityIssues && qualityIssues.length > 0 && (
            <TooltipChip
              label={`${qualityIssues.length} quality ${qualityIssues.length === 1 ? 'issue' : 'issues'}`}
              details={qualityIssues}
              color="yellow"
            />
          )}
        </div>

        {!isExistingReply && (
          <Callout tone="warning" icon={RiTimeLine} className="mt-1">
            <div className="flex flex-col gap-0.5 text-caption-1-medium">
              <span>
                <span className="text-caption-1-semibold">Scheduled:</span> {scheduledHours}h after discussion creation
              </span>
              <span>
                Will be posted: {scheduledDate.toLocaleDateString()} at {scheduledDate.toLocaleTimeString()}
              </span>
              <span className="italic">Preview only - not saved to database yet</span>
            </div>
          </Callout>
        )}
      </div>

      <Button
        variant="secondary"
        size="small"
        iconOnly
        leadingIcon={RiDeleteBinLine}
        className="absolute end-3 top-3"
        onClick={() => onDeleteReply(index, reply.id)}
        aria-label="Delete this reply"
        title="Delete this reply"
      />
    </article>
  );
};

export default React.memo(ReplyCard);
