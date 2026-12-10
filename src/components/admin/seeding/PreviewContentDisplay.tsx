/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiAddLine, RiChat3Line, RiErrorWarningLine, RiEyeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import React, { useMemo } from 'react';
import DiscussionContent from '@/components/discussions/DiscussionContent';
import { DiscussionTemp } from '@/types/threads';
import { useReplyEditor } from '@/hooks/useReplyEditor';
import { useDiscussionEditor } from '@/hooks/useDiscussionEditor';
import { previewRunKey } from '@/hooks/useThreadGenerator';
import type { useThreadGenerator } from '@/hooks/useThreadGenerator';
import { countThreads } from '@/utils/replyTree';
import PreviewHeader from './discussion/PreviewHeader';
import DiscussionPreviewCard from './discussion/DiscussionPreviewCard';
import MoodSelector from './discussion/MoodSelector';
import ReplyCard from './discussion/ReplyCard';
import { Callout, SpinnerIcon } from './seedingUi';
import ThreadGeneratorBar from './thread/ThreadGeneratorBar';
import ThreadRunPanel, { isRunActive } from './thread/ThreadRunPanel';
import NestedReplyList from './thread/NestedReplyList';
import BulkGenerateBar from './thread/BulkGenerateBar';
import { defaultReplyCount } from './thread/threadUi';

export type ThreadGeneratorApi = Pick<
  ReturnType<typeof useThreadGenerator>,
  'runs' | 'bulk' | 'generateForPreview' | 'generateBulk' | 'cancel' | 'clearRun'
>;

interface PreviewContentDisplayProps {
  previewContent: any[];
  selectedMoodForIndex: Record<number, string>;
  generatingReplyForIndex: number | null;
  expandedReplies: Record<number, boolean>;
  aiApiKey: string;
  /** Legacy one-reply generation; the action bar is hidden when neither this nor `threadGenerator` is set. */
  onAddReply?: (discussionIndex: number) => void;
  onDeleteReply: (discussionIndex: number, replyId: string) => void;
  onMoodSelect: (discussionIndex: number, mood: string) => void;
  onToggleExpandReplies: (discussionIndex: number) => void;
  onClearReplies?: (discussionIndex: number) => void;
  onUpdateReply?: (discussionIndex: number, replyId: string, newContent: string) => void;
  onUpdateDiscussion?: (discussionIndex: number, field: 'content' | 'title', newValue: string) => void;
  /** Harness thread generator (generation tab). */
  threadGenerator?: ThreadGeneratorApi;
  /** Replies-per-discussion range from the generation settings. */
  repliesRange?: { min: number; max: number };
}

/** Top-level threads shown before "Show All"; children always stay with their parent. */
const COLLAPSED_THREAD_COUNT = 3;

function toDiscussionPreview(item: any, index: number): DiscussionTemp | null {
  if (!item.transformedTitle || !item.transformedContent) return null;
  return {
    id: `preview_${index}`,
    title: item.transformedTitle,
    excerpt: item.summary || item.transformedContent.substring(0, 200) + '...',
    content: item.transformedContent,
    author: item.assignedAuthor || 'Unknown Author',
    authorId: item.assignedAuthorId || 'unknown',
    avatar: '/avatars/default.png',
    category: item.category || 'General Discussion',
    replies: item.actualReplyCount || 0,
    views: Math.floor(Math.random() * 500) + 50, // Mock views for preview
    lastActivity: new Date().toISOString(),
    createdAt: new Date(),
    updatedAt: new Date(),
    isLocked: false,
    isPinned: false,
    tags: item.tags || [],
    upvotes: Math.floor(Math.random() * 50) + 10,
    downvotes: Math.floor(Math.random() * 5),
    userVote: null,
    isBlogPost: false
  };
}

const PreviewContentDisplay: React.FC<PreviewContentDisplayProps> = ({
  previewContent,
  selectedMoodForIndex,
  generatingReplyForIndex,
  expandedReplies,
  aiApiKey,
  onAddReply,
  onDeleteReply,
  onMoodSelect,
  onToggleExpandReplies,
  onClearReplies,
  onUpdateReply,
  onUpdateDiscussion,
  threadGenerator,
  repliesRange,
}) => {
  const {
    editContent,
    setEditContent,
    startEditing,
    saveEdit,
    cancelEdit,
    isEditing
  } = useReplyEditor(onUpdateReply);
  
  const {
    editContent: discussionEditContent,
    setEditContent: setDiscussionEditContent,
    startEditing: startDiscussionEditing,
    saveEdit: saveDiscussionEdit,
    cancelEdit: cancelDiscussionEdit,
    isEditing: isDiscussionEditing
  } = useDiscussionEditor(onUpdateDiscussion);

  // Built once per preview change, so the mock view/vote counts stay put
  // across unrelated re-renders (mood picks, edits, toasts).
  const discussionsForPreview = useMemo(
    () => (previewContent || []).map(toDiscussionPreview),
    [previewContent],
  );

  if (!previewContent || previewContent.length === 0) {
    return null;
  }

  const handleClearAllReplies = () => {
    previewContent.forEach((_, index) => {
      if (onClearReplies) onClearReplies(index);
    });
  };

  const hasApiKey = !!aiApiKey.trim();
  const replyCount = defaultReplyCount(repliesRange);
  const bulkRunning = !!threadGenerator?.bulk?.running;
  const anyPreviewRunActive = !!threadGenerator && previewContent.some((_, i) => isRunActive(threadGenerator.runs[previewRunKey(i)]));

  const handleBulkGenerate = () => {
    threadGenerator?.generateBulk(
      previewContent.flatMap((item, i) =>
        discussionsForPreview[i] ? [{ key: previewRunKey(i), previewIndex: i, preview: item }] : [],
      ),
    );
  };

  return (
    <section
      id="ai-processed-content"
      className="mb-6 flex flex-col rounded-3xl border border-border-button-default bg-background-primary-default"
    >
      <PreviewHeader
        hasReplies={previewContent.some(item => item.replies && item.replies.length > 0)}
        onClearAllReplies={onClearReplies ? handleClearAllReplies : undefined}
      />
      <div className="flex flex-col gap-6 p-5">
        {threadGenerator && (
          <BulkGenerateBar
            bulk={threadGenerator.bulk}
            itemCount={discussionsForPreview.filter(Boolean).length}
            range={repliesRange}
            isDisabled={anyPreviewRunActive}
            onGenerate={handleBulkGenerate}
            onCancel={() => threadGenerator.cancel('bulk')}
          />
        )}

        {previewContent.map((item, index) => {
          const discussionForPreview = discussionsForPreview[index];

          if (!discussionForPreview) {
            console.error(`🔄 Preview item ${index} missing required fields:`, {
              hasTransformedTitle: !!item.transformedTitle,
              hasTransformedContent: !!item.transformedContent,
              itemKeys: Object.keys(item)
            });
            return (
              <Callout key={index} tone="error" icon={RiErrorWarningLine} title={`Error: Discussion ${index + 1} is missing required data.`}>
                Missing: {!item.transformedTitle ? 'title' : ''} {!item.transformedContent ? 'content' : ''}
              </Callout>
            );
          }

          const isGenerating = generatingReplyForIndex === index;
          const replies: any[] = item.replies || [];
          const isExpanded = !!expandedReplies[index];
          const threadCount = countThreads(replies);
          const runKey = previewRunKey(index);
          const run = threadGenerator?.runs[runKey];
          const runActive = isRunActive(run);

          return (
            <article
              key={index}
              className="flex flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default"
            >
              <DiscussionPreviewCard
                item={item}
                originalLength={item.originalLength}
                contentLength={item.contentLength}
                assignedAuthor={item.assignedAuthor}
                category={item.category}
                actualReplyCount={item.actualReplyCount}
              />

              <DiscussionContent 
                discussion={discussionForPreview}
                isEditable={true}
                isContentEditing={isDiscussionEditing(index, 'content')}
                editContent={discussionEditContent}
                onStartEdit={(content) => startDiscussionEditing(index, 'content', content)}
                onSaveEdit={() => saveDiscussionEdit(index, 'content')}
                onCancelEdit={cancelDiscussionEdit}
                onSetEditContent={setDiscussionEditContent}
              />
              
              {(threadGenerator || onAddReply) && (
                <div className="flex flex-col gap-4 border-t border-separator-border bg-background-secondary-default px-5 py-4">
                  <p className="flex items-center gap-1.5 text-body-2-regular text-text-secondary">
                    <RiEyeLine className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                    <span>
                      <span className="text-body-2-medium text-text-primary">Preview:</span> This is how the discussion will appear on the forum
                    </span>
                  </p>

                  {threadGenerator ? (
                    <ThreadGeneratorBar
                      // Re-seeds the count when the replies-per-discussion setting changes.
                      key={replyCount}
                      defaultCount={replyCount}
                      isRunning={runActive && !bulkRunning}
                      isDisabled={bulkRunning || runActive}
                      onGenerate={({ count, moodBias }) => threadGenerator.generateForPreview(index, item, { count, moodBias })}
                      onCancel={() => threadGenerator.cancel(runKey)}
                    >
                      {onAddReply && (
                        <Button
                          variant="ghost"
                          size="small"
                          leadingIcon={isGenerating ? SpinnerIcon : RiAddLine}
                          onClick={() => onAddReply(index)}
                          disabled={isGenerating || !hasApiKey || runActive}
                          aria-busy={isGenerating || undefined}
                          title={hasApiKey ? 'Add a single reply with the mood selected below' : 'Add an API key to generate single replies'}
                        >
                          {isGenerating ? 'Generating Reply...' : 'Add one reply'}
                        </Button>
                      )}
                    </ThreadGeneratorBar>
                  ) : onAddReply ? (
                    <div>
                      <Button
                        variant="primary"
                        size="small"
                        leadingIcon={isGenerating ? SpinnerIcon : RiAddLine}
                        onClick={() => onAddReply(index)}
                        disabled={isGenerating || !hasApiKey}
                        aria-busy={isGenerating || undefined}
                      >
                        {isGenerating ? 'Generating Reply...' : 'Add one reply'}
                      </Button>
                    </div>
                  ) : null}

                  {onAddReply && (
                    <MoodSelector
                      discussionIndex={index}
                      selectedMood={selectedMoodForIndex[index]}
                      onMoodSelect={onMoodSelect}
                    />
                  )}

                  {run && threadGenerator && (
                    <ThreadRunPanel
                      run={run}
                      onDismiss={() => threadGenerator.clearRun(runKey)}
                    />
                  )}
                </div>
              )}
              
              {replies.length > 0 && (
                <div className="flex flex-col gap-3 border-t border-separator-border px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="flex items-center gap-1.5 text-body-medium text-text-primary">
                      <RiChat3Line className="size-4 text-foreground-icon-secondary" aria-hidden />
                      Generated Replies ({replies.length})
                    </h4>
                    <div className="flex items-center gap-2">
                      {onClearReplies && (
                        <Button variant="ghost" size="small" onClick={() => onClearReplies(index)} disabled={runActive}>
                          Clear All
                        </Button>
                      )}
                      {threadCount > COLLAPSED_THREAD_COUNT && (
                        <Button
                          variant="secondary"
                          size="small"
                          onClick={() => onToggleExpandReplies(index)}
                          aria-expanded={isExpanded}
                        >
                          {isExpanded ? 'Show Less' : 'Show All'}
                        </Button>
                      )}
                    </div>
                  </div>
                  <NestedReplyList
                    replies={replies}
                    visibleThreads={isExpanded ? undefined : COLLAPSED_THREAD_COUNT}
                    renderHidden={(hidden) => (
                      <p className="py-1 text-center text-caption-1-medium text-text-tertiary">
                        Click &quot;Show All&quot; to see {hidden} more {hidden === 1 ? 'reply' : 'replies'}...
                      </p>
                    )}
                    renderReply={({ reply, sourceIndex }) => {
                      // The source index identifies the reply for editing; it is stable while replies stream in.
                      const editing = isEditing(index, sourceIndex);
                      return (
                        <ReplyCard
                          reply={reply}
                          index={index}
                          replyIdx={sourceIndex}
                          isEditing={editing}
                          // Only the card being edited reads the draft, so the memoized
                          // siblings skip re-rendering on every keystroke.
                          editContent={editing ? editContent : ''}
                          onStartEdit={startEditing}
                          onSaveEdit={saveEdit}
                          onCancelEdit={cancelEdit}
                          onSetEditContent={setEditContent}
                          onDeleteReply={onDeleteReply}
                          stance={reply.harness?.stance}
                          qualityIssues={reply.harness?.qualityIssues}
                        />
                      );
                    }}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default PreviewContentDisplay;
