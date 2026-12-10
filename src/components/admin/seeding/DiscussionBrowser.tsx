/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AlertDialog } from '@/components/base/modal/modal';
import { RiSparkling2Line } from '@remixicon/react';
import { discussionRunKey, useThreadGenerator } from '@/hooks/useThreadGenerator';
import ExistingDiscussionGenerator from './thread/ExistingDiscussionGenerator';
import BulkGenerateBar from './thread/BulkGenerateBar';
import BulkRunItems from './thread/BulkRunItems';
import { defaultReplyCount } from './thread/threadUi';
import DiscussionFilters from './discussion/DiscussionFilters';
import DiscussionList from './discussion/DiscussionList';
import DiscussionActions from './discussion/DiscussionActions';
import PreviewContentDisplay from './PreviewContentDisplay';
import {
  useDiscussionReplies,
  useDiscussionComments,
  useDiscussionFetching,
  useDiscussionNavigation,
  useDiscussionActions
} from './discussion/hooks';

interface DiscussionBrowserProps {
  showLoadingToast: (title: string, message: string) => void;
  showSuccessToast: (title: string, message: string) => void;
  showErrorToast: (title: string, message: string) => void;
  aiProvider: string;
  aiModel: string;
  aiApiKey: string;
  temperature: number;
  activePersonas: string[];
  repliesPerDiscussion: { min: number; max: number };
  maxNestingDepth: number;
}

interface CheckedDiscussion {
  id: string;
  title: string;
}

const DISCUSSIONS_PER_PAGE = 10;
const EXPANDED_REPLIES = { 0: true };
const noop = () => {};

export default function DiscussionBrowser({
  showLoadingToast,
  showSuccessToast,
  showErrorToast,
  aiProvider,
  aiModel,
  aiApiKey,
  temperature,
  activePersonas,
  repliesPerDiscussion,
  maxNestingDepth
}: DiscussionBrowserProps) {
  const [discussionsPerPage] = useState(DISCUSSIONS_PER_PAGE);

  // Stable objects keep the hooks' memoized callbacks from churning each render.
  const toastHandlers = useMemo(
    () => ({ showLoadingToast, showSuccessToast, showErrorToast }),
    [showLoadingToast, showSuccessToast, showErrorToast],
  );

  const { threads, totalThreads, totalPages, isLoading, fetchDiscussions } = useDiscussionFetching({ 
    discussionsPerPage 
  });

  const {
    selectedDiscussion,
    filter,
    searchQuery,
    currentPage,
    setSearchQuery,
    handleFilterChange,
    handlePageChange,
    handleRefresh,
    handleDiscussionSelect
  } = useDiscussionNavigation({ fetchDiscussions });

  const aiConfig = useMemo(
    () => ({ provider: aiProvider, model: aiModel, apiKey: aiApiKey, temperature }),
    [aiProvider, aiModel, aiApiKey, temperature],
  );

  useEffect(() => {
    fetchDiscussions({ page: 1, filter: 'forum' });
  }, [fetchDiscussions]);

  const {
    existingReplies,
    loadingReplies,
    fetchExistingReplies,
    fixDiscussionAvatars,
    randomizeReplyTimes
  } = useDiscussionReplies(toastHandlers);

  const commentAddedCallback = useCallback(() => {
    handleRefresh();
    if (selectedDiscussion) {
      fetchExistingReplies(selectedDiscussion.id);
    }
  }, [handleRefresh, selectedDiscussion, fetchExistingReplies]);

  const {
    isGenerating,
    generateAIComments,
    addCustomComment
  } = useDiscussionComments(aiConfig, toastHandlers, commentAddedCallback);

  const {
    selectedMoodForIndex,
    handleMoodSelect,
    handleDeleteReply,
    handleClearReplies,
    handleUpdateReply,
    handleAddCustomComment
  } = useDiscussionActions({
    selectedDiscussion,
    fetchExistingReplies,
    addCustomComment,
    showLoadingToast,
    showSuccessToast,
    showErrorToast
  });

  const handleDiscussionSelectWithReplies = useCallback((discussion: any) => {
    handleDiscussionSelect(discussion);
    fetchExistingReplies(discussion.id);
  }, [handleDiscussionSelect, fetchExistingReplies]);

  const previewContent = useMemo(
    () =>
      selectedDiscussion
        ? [{
            transformedTitle: selectedDiscussion.title,
            transformedContent: selectedDiscussion.content,
            summary: selectedDiscussion.excerpt,
            assignedAuthor: selectedDiscussion.authorName || 'Unknown Author',
            assignedAuthorId: selectedDiscussion.authorId || 'unknown',
            category: selectedDiscussion.category || 'General Discussion',
            actualReplyCount: existingReplies.length,
            replies: existingReplies,
            tags: selectedDiscussion.tags || [],
            contentLength: selectedDiscussion.content?.length || 0,
            originalLength: selectedDiscussion.content?.length || 0
          }]
        : [],
    [selectedDiscussion, existingReplies],
  );

  const threadGenerator = useThreadGenerator({
    aiConfig,
    activePersonas,
    maxDepth: maxNestingDepth,
    repliesPerDiscussion,
  });
  const { bulk, generateBulk, cancel: cancelRun } = threadGenerator;
  const bulkRunning = !!bulk?.running;

  // Bulk "Seed selected": checked discussions survive paging, so a batch can span pages.
  const [checked, setChecked] = useState<Map<string, CheckedDiscussion>>(() => new Map());
  const [lastBulkItems, setLastBulkItems] = useState<CheckedDiscussion[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const checkedIds = useMemo(() => new Set(checked.keys()), [checked]);

  const handleToggleChecked = useCallback((discussion: any, isChecked: boolean) => {
    setChecked(prev => {
      const next = new Map(prev);
      if (isChecked) next.set(discussion.id, { id: discussion.id, title: discussion.title });
      else next.delete(discussion.id);
      return next;
    });
  }, []);

  const handleSetPageChecked = useCallback((discussions: any[], isChecked: boolean) => {
    setChecked(prev => {
      const next = new Map(prev);
      for (const d of discussions) {
        if (isChecked) next.set(d.id, { id: d.id, title: d.title });
        else next.delete(d.id);
      }
      return next;
    });
  }, []);

  const startBulkSeed = useCallback(() => {
    const items = Array.from(checked.values());
    setLastBulkItems(items);
    setChecked(new Map());
    generateBulk(
      items.map(item => ({ key: discussionRunKey(item.id), discussionId: item.id })),
      { publish: true },
    );
  }, [checked, generateBulk]);

  // Refresh counts and the open discussion once a bulk run has written its replies.
  const wasBulkRunning = useRef(false);
  useEffect(() => {
    if (wasBulkRunning.current && !bulkRunning) {
      handleRefresh();
      if (selectedDiscussion) fetchExistingReplies(selectedDiscussion.id);
    }
    wasBulkRunning.current = bulkRunning;
  }, [bulkRunning, handleRefresh, selectedDiscussion, fetchExistingReplies]);

  const handleThreadPublished = useCallback(() => {
    handleRefresh();
    if (selectedDiscussion) fetchExistingReplies(selectedDiscussion.id);
  }, [handleRefresh, selectedDiscussion, fetchExistingReplies]);

  const onDeleteReply = useCallback((_index: number, replyId: string) => handleDeleteReply(replyId), [handleDeleteReply]);
  const onMoodSelect = useCallback((_index: number, mood: string) => handleMoodSelect(mood), [handleMoodSelect]);
  const onClearReplies = useCallback((_index: number) => handleClearReplies(), [handleClearReplies]);
  const onUpdateReply = useCallback(
    (_index: number, replyId: string, newContent: string) => handleUpdateReply(replyId, newContent),
    [handleUpdateReply],
  );

  return (
    <div className="flex flex-col gap-6">
      <DiscussionFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filter={filter}
        setFilter={handleFilterChange}
        filteredCount={totalThreads}
        onRefresh={handleRefresh}
      />

      {(checked.size > 0 || bulk) && (
        <div className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <BulkGenerateBar
            bulk={bulk}
            itemCount={bulkRunning ? bulk?.total ?? 0 : checked.size}
            range={repliesPerDiscussion}
            label={`Seed selected (${checked.size})`}
            isDisabled={checked.size === 0}
            showPublished
            onGenerate={() => setConfirmOpen(true)}
            onCancel={() => cancelRun('bulk')}
          />
          {lastBulkItems.length > 0 && <BulkRunItems items={lastBulkItems} runs={threadGenerator.runs} />}
        </div>
      )}

      <AlertDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="default"
        icon={RiSparkling2Line}
        title={`Seed ${checked.size} ${checked.size === 1 ? 'discussion' : 'discussions'}?`}
        description={`Each selected discussion gets ${repliesPerDiscussion.min}?${repliesPerDiscussion.max} AI persona replies, published to the live forum as they finish.`}
        confirmLabel="Seed and publish"
        onConfirm={startBulkSeed}
      />

      <DiscussionList
        discussions={threads}
        selectedDiscussion={selectedDiscussion}
        onDiscussionSelect={handleDiscussionSelectWithReplies}
        currentPage={currentPage}
        setCurrentPage={handlePageChange}
        discussionsPerPage={discussionsPerPage}
        totalCount={totalThreads}
        totalPages={totalPages}
        isLoading={isLoading}
        checkedIds={checkedIds}
        onToggleChecked={handleToggleChecked}
        onSetPageChecked={handleSetPageChecked}
        isSelectionDisabled={bulkRunning}
      />

      {selectedDiscussion && (
        <DiscussionActions
          selectedDiscussion={selectedDiscussion}
          onAddCustomComment={handleAddCustomComment}
          onRandomizeTimes={randomizeReplyTimes}
          onFixAvatars={fixDiscussionAvatars}
          isGenerating={isGenerating}
        />
      )}

      {selectedDiscussion && (
        <ExistingDiscussionGenerator
          key={selectedDiscussion.id}
          discussion={selectedDiscussion}
          generator={threadGenerator}
          defaultCount={defaultReplyCount(repliesPerDiscussion)}
          isBulkRunning={bulkRunning}
          onPublished={handleThreadPublished}
          showLoadingToast={showLoadingToast}
          showSuccessToast={showSuccessToast}
          showErrorToast={showErrorToast}
        />
      )}

      {selectedDiscussion && (
        <PreviewContentDisplay
          previewContent={previewContent}
          selectedMoodForIndex={selectedMoodForIndex}
          generatingReplyForIndex={isGenerating ? 0 : null}
          expandedReplies={EXPANDED_REPLIES}
          aiApiKey={aiApiKey}
          onDeleteReply={onDeleteReply}
          onMoodSelect={onMoodSelect}
          onToggleExpandReplies={noop}
          onClearReplies={onClearReplies}
          onUpdateReply={onUpdateReply}
        />
      )}
    </div>
  );
}
