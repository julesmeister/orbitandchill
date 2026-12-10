/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import React, { useState, useEffect, useMemo } from 'react';
import type { Key } from 'react-aria-components';
import { RiInformationLine, RiRefreshLine, RiSwapLine } from '@remixicon/react';
import { useShallow } from 'zustand/react/shallow';
import { useAdminStore } from '@/store/adminStore';
import { Callout, SeedingCard, SpinnerIcon } from './seedingUi';

interface DiscussionCommentReplacerProps {
  previewContent: any[];
  onReplaceComments: (discussionId: string, newReplies: any[]) => Promise<void>;
  showLoadingToast: (title: string, message: string) => void;
  showSuccessToast: (title: string, message: string) => void;
  showErrorToast: (title: string, message: string) => void;
}

export default function DiscussionCommentReplacer({ 
  previewContent,
  onReplaceComments,
  showLoadingToast,
  showSuccessToast,
  showErrorToast
}: DiscussionCommentReplacerProps) {
  const { threads, loadThreads } = useAdminStore(
    useShallow((state) => ({ threads: state.threads, loadThreads: state.loadThreads })),
  );
  const [selectedDiscussionId, setSelectedDiscussionId] = useState<string>('');
  const [isReplacing, setIsReplacing] = useState(false);
  const [showSelector, setShowSelector] = useState(false);

  useEffect(() => {
    if (threads.length === 0) {
      loadThreads();
    }
  }, [threads.length, loadThreads]);

  const forumDiscussions = useMemo(
    () => threads.filter(t => !t.isBlogPost && t.isPublished),
    [threads],
  );
  const selectedDiscussion = useMemo(
    () => forumDiscussions.find(d => d.id === selectedDiscussionId),
    [forumDiscussions, selectedDiscussionId],
  );
  const newReplyCount = previewContent[0]?.replies?.length || 0;

  const handleReplaceComments = async () => {
    if (!selectedDiscussionId || previewContent.length === 0) {
      showErrorToast('Replace Failed', 'Please select a discussion and ensure you have preview content.');
      return;
    }

    const selectedPreview = previewContent[0];
    if (!selectedPreview || !selectedPreview.replies || selectedPreview.replies.length === 0) {
      showErrorToast('Replace Failed', 'No replies found in preview content.');
      return;
    }

    setIsReplacing(true);
    showLoadingToast('Replacing Comments', 'Updating discussion comments...');

    try {
      const response = await fetch('/api/admin/replace-discussion-comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          discussionId: selectedDiscussionId,
          newReplies: selectedPreview.replies.map((reply: any) => ({
            content: reply.content,
            authorId: reply.authorId,
            authorName: reply.authorName,
            parentReplyId: reply.parentReplyId,
            upvotes: reply.upvotes || 0,
            downvotes: reply.downvotes || 0,
          })),
        }),
      });

      const result = await response.json();

      if (result.success) {
        showSuccessToast('Comments Replaced', `Successfully replaced ${result.repliesCount} comments in the discussion.`);
        setSelectedDiscussionId('');
        setShowSelector(false);
        loadThreads();
      } else {
        showErrorToast('Replace Failed', result.error || 'Failed to replace comments.');
      }
    } catch (error) {
      showErrorToast('Replace Error', 'Failed to replace comments: ' + (error as Error).message);
    } finally {
      setIsReplacing(false);
    }
  };

  const handleSelectionChange = (key: Key | null) => {
    setSelectedDiscussionId(key == null ? '' : String(key));
  };

  return (
    <SeedingCard
      title="Replace Discussion Comments"
      description="Replace all comments in an existing discussion with the AI-generated comments from your preview."
      icon={RiSwapLine}
      className="mb-6"
      bodyClassName="flex flex-col gap-4"
      actions={
        <Button
          variant={showSelector ? 'secondary' : 'primary'}
          onClick={() => setShowSelector(!showSelector)}
          disabled={previewContent.length === 0 || !previewContent[0]?.replies?.length}
        >
          {showSelector ? 'Cancel' : 'Replace Comments'}
        </Button>
      }
    >
      {showSelector ? (
        <>
          <Select
            label="Select Discussion to Update"
            placeholder="-- Select a discussion --"
            selectedKey={selectedDiscussionId || null}
            onSelectionChange={handleSelectionChange}
            isDisabled={isReplacing}
            variant="comfortable"
            className="w-full"
            popoverClassName="w-(--trigger-width)"
          >
            {forumDiscussions.map((discussion) => (
              <SelectItem key={discussion.id} id={discussion.id} textValue={discussion.title}>
                {discussion.title} ({discussion.replies} replies)
              </SelectItem>
            ))}
          </Select>

          {selectedDiscussionId && (
            <Callout tone="info" icon={RiInformationLine} title="Preview">
              <p>
                This will replace all existing comments in the selected discussion with{' '}
                <span className="text-body-2-semibold">{newReplyCount}</span> new AI-generated comments.
              </p>
              {selectedDiscussion && (
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <dt className="text-body-2-medium">Current discussion</dt>
                  <dd>{selectedDiscussion.title}</dd>
                  <dt className="text-body-2-medium">Current comment count</dt>
                  <dd>{selectedDiscussion.replies}</dd>
                  <dt className="text-body-2-medium">New comment count</dt>
                  <dd>{newReplyCount}</dd>
                </dl>
              )}
            </Callout>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setShowSelector(false);
                setSelectedDiscussionId('');
              }}
              disabled={isReplacing}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              leadingIcon={isReplacing ? SpinnerIcon : RiRefreshLine}
              onClick={handleReplaceComments}
              disabled={!selectedDiscussionId || isReplacing}
              aria-busy={isReplacing || undefined}
            >
              {isReplacing ? 'Replacing...' : 'Confirm Replace'}
            </Button>
          </div>
        </>
      ) : null}
    </SeedingCard>
  );
}
