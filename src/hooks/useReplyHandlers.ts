/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useCallback } from 'react';
import { reparentChildren } from '@/utils/replyTree';

interface UseReplyHandlersProps {
  previewContent: any[];
  selectedMoodForIndex: Record<number, string>;
  aiProvider: string;
  aiModel: string;
  aiApiKey: string;
  temperature: number;
  activePersonas: string[];
  setPreviewContent: (updater: (prev: any[]) => any[]) => void;
  setSeedingResults: (results: any | ((prev: any) => any)) => void;
  addReplyWithToast: (
    discussionIndex: number,
    previewContent: any[],
    selectedMoodForIndex: Record<number, string>,
    aiProvider: string,
    aiModel: string,
    aiApiKey: string,
    temperature: number,
    activePersonas: string[],
    setPreviewContent: (updater: (prev: any[]) => any[]) => void,
    setSeedingResults: (results: any) => void
  ) => Promise<any>;
  deleteReplyWithToast: (
    discussionIndex: number,
    replyId: string,
    setPreviewContent: (updater: (prev: any[]) => any[]) => void,
    setSeedingResults: (results: any) => void
  ) => void;
}

export function useReplyHandlers({
  previewContent,
  selectedMoodForIndex,
  aiProvider,
  aiModel,
  aiApiKey,
  temperature,
  activePersonas,
  setPreviewContent,
  setSeedingResults,
  addReplyWithToast,
  deleteReplyWithToast
}: UseReplyHandlersProps) {
  
  const handleAddReplyWrapper = useCallback(async (discussionIndex: number) => {
    // Get the current mood for this discussion
    const currentMood = selectedMoodForIndex[discussionIndex] || 'supportive';
    
    await addReplyWithToast(
      discussionIndex,
      previewContent,
      selectedMoodForIndex,
      aiProvider,
      aiModel,
      aiApiKey,
      temperature,
      activePersonas,
      setPreviewContent,
      setSeedingResults
    );
  }, [
    previewContent,
    selectedMoodForIndex,
    aiProvider,
    aiModel,
    aiApiKey,
    temperature,
    activePersonas,
    setPreviewContent,
    setSeedingResults,
    addReplyWithToast
  ]);

  const handleDeleteReply = useCallback((discussionIndex: number, replyId: string) => {
    // Move the deleted reply's children up to its parent before it is removed, so nested threads survive.
    setPreviewContent(prev => prev.map((item, index) => {
      if (index !== discussionIndex || !Array.isArray(item.replies)) return item;
      // deleteReplyWithToast then removes the reply itself and reports the result.
      return { ...item, replies: reparentChildren(item.replies, replyId) };
    }));
    deleteReplyWithToast(discussionIndex, replyId, setPreviewContent, setSeedingResults);
  }, [deleteReplyWithToast, setPreviewContent, setSeedingResults]);

  const handleClearReplies = useCallback((discussionIndex: number) => {
    setPreviewContent(prev => {
      const updated = [...prev];
      if (updated[discussionIndex]) {
        updated[discussionIndex] = {
          ...updated[discussionIndex],
          replies: [],
          actualReplyCount: 0
        };
      }
      return updated;
    });
    
    setSeedingResults((prev: any) => ({
      ...prev,
      message: 'Replies cleared from preview'
    }));
  }, [setPreviewContent, setSeedingResults]);

  const handleUpdateReply = useCallback((discussionIndex: number, replyId: string, newContent: string) => {
    setPreviewContent(prev => {
      const updated = [...prev];
      if (updated[discussionIndex] && updated[discussionIndex].replies) {
        updated[discussionIndex].replies = updated[discussionIndex].replies.map((reply: any) =>
          reply.id === replyId ? { ...reply, content: newContent } : reply
        );
      }
      return updated;
    });
    
    setSeedingResults((prev: any) => ({
      ...prev,
      message: 'Reply content updated'
    }));
  }, [setPreviewContent, setSeedingResults]);

  const handleUpdateDiscussion = useCallback((discussionIndex: number, field: 'content' | 'title', newValue: string) => {
    setPreviewContent(prev => {
      const updated = [...prev];
      if (updated[discussionIndex]) {
        if (field === 'content') {
          updated[discussionIndex].transformedContent = newValue;
        } else if (field === 'title') {
          updated[discussionIndex].transformedTitle = newValue;
        }
      }
      return updated;
    });
    
    setSeedingResults((prev: any) => ({
      ...prev,
      message: `Discussion ${field} updated`
    }));
  }, [setPreviewContent, setSeedingResults]);

  return {
    handleAddReplyWrapper,
    handleDeleteReply,
    handleClearReplies,
    handleUpdateReply,
    handleUpdateDiscussion
  };
}