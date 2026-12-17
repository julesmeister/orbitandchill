/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiAddLine, RiChatNewLine, RiTimeLine, RiUserLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Textarea } from "@/components/base/textarea/textarea";
import React, { useState } from 'react';
import { SeedingCard, SpinnerIcon } from '../seedingUi';

interface DiscussionActionsProps {
  selectedDiscussion: any;
  onAddCustomComment: (discussionId: string, comment: string) => Promise<void>;
  onRandomizeTimes: (discussionId: string) => Promise<void>;
  onFixAvatars: (discussionId: string) => Promise<void>;
  isGenerating: boolean;
}

export default function DiscussionActions({
  selectedDiscussion,
  onAddCustomComment,
  onRandomizeTimes,
  onFixAvatars,
  isGenerating
}: DiscussionActionsProps) {
  const [commentText, setCommentText] = useState('');
  const [randomizingTimes, setRandomizingTimes] = useState(false);
  const [fixingAvatars, setFixingAvatars] = useState(false);

  if (!selectedDiscussion) return null;

  const handleAddCustomComment = async () => {
    await onAddCustomComment(selectedDiscussion.id, commentText);
    setCommentText('');
  };

  const handleRandomizeTimes = async () => {
    setRandomizingTimes(true);
    await onRandomizeTimes(selectedDiscussion.id);
    setRandomizingTimes(false);
  };

  const handleFixAvatars = async () => {
    setFixingAvatars(true);
    await onFixAvatars(selectedDiscussion.id);
    setFixingAvatars(false);
  };

  return (
    <SeedingCard
      title={`Actions for: ${selectedDiscussion.title}`}
      actions={
        <>
          <Button
            variant="secondary"
            leadingIcon={randomizingTimes ? SpinnerIcon : RiTimeLine}
            onClick={handleRandomizeTimes}
            disabled={randomizingTimes}
            aria-busy={randomizingTimes || undefined}
          >
            {randomizingTimes ? 'Randomizing...' : 'Randomize Times & Likes'}
          </Button>
          <Button
            variant="secondary"
            leadingIcon={fixingAvatars ? SpinnerIcon : RiUserLine}
            onClick={handleFixAvatars}
            disabled={fixingAvatars}
            aria-busy={fixingAvatars || undefined}
          >
            {fixingAvatars ? 'Fixing Avatars...' : 'Fix Avatar Paths'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-separator-border p-4">
        <h4 className="flex items-center gap-1.5 text-body-medium text-text-primary">
          <RiChatNewLine className="size-4 text-foreground-icon-secondary" aria-hidden />
          Add Custom Comment
        </h4>
        <Textarea
          aria-label="Custom comment"
          value={commentText}
          onChange={setCommentText}
          placeholder="Enter your custom comment here..."
          rows={4}
          resize="none"
        />
        <div className="flex gap-2">
          <Button
            variant="primary"
            leadingIcon={isGenerating ? SpinnerIcon : RiAddLine}
            onClick={handleAddCustomComment}
            disabled={isGenerating || !commentText.trim()}
            aria-busy={isGenerating || undefined}
          >
            {isGenerating ? 'Adding...' : 'Add Comment'}
          </Button>
          <Button
            variant="ghost"
            onClick={() => setCommentText('')}
            disabled={isGenerating || !commentText.trim()}
          >
            Clear
          </Button>
        </div>
      </div>
    </SeedingCard>
  );
}
