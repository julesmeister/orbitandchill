/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import dynamic from 'next/dynamic';
import { useCallback, useMemo } from 'react';
import { RiDraftLine, RiSendPlaneLine } from '@remixicon/react';
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from '@/components/base/modal/modal';
import { Skeleton, SkeletonText } from '@/components/base/skeleton/skeleton';
import { User } from '@/types/user';
import type { PostFormData, Thread } from './types';

function DiscussionFormSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-4 py-2">
      <Skeleton shape="text" className="h-4 w-24" />
      <Skeleton className="h-9 w-full" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-[300px] w-full sm:h-[400px]" />
      <SkeletonText lines={2} />
    </div>
  );
}

// The form pulls in the rich text editor; load it only when the modal opens.
const DiscussionForm = dynamic(() => import('../../forms/DiscussionForm'), {
  ssr: false,
  loading: () => <DiscussionFormSkeleton />,
});

interface PostFormModalProps {
  isVisible: boolean;
  isLoading: boolean;
  editingPost: string | null;
  threads: Thread[];
  formDataRef: React.MutableRefObject<PostFormData | null>;
  onCancel: () => void;
  onAdminOptionsChange: (formData: PostFormData) => void;
  onButtonSubmit: (shouldPublish: boolean) => Promise<void>;
  user?: User | null;
}

const noopSubmit = () => {
  // Intentional submits go through the footer buttons, not the form's own submit
};

export default function PostFormModal({
  isVisible,
  isLoading,
  editingPost,
  threads,
  formDataRef,
  onCancel,
  onAdminOptionsChange,
  onButtonSubmit,
  user
}: PostFormModalProps) {
  const editingThread = useMemo(
    () => (editingPost ? threads.find((t: any) => t.id === editingPost) : undefined),
    [editingPost, threads]
  );
  const username = user?.username;

  const initialData = useMemo(() => {
    if (!isVisible) return null;

    if (editingPost) {
      if (!editingThread) {
        return {};
      }
      const formData = {
        title: editingThread.title || '',
        content: editingThread.content || '',
        excerpt: editingThread.excerpt || '',
        category: editingThread.category || 'Natal Charts',
        tags: Array.isArray(editingThread.tags) ? editingThread.tags : [],
        slug: editingThread.slug,
        authorName: editingThread.authorName || '',
        isBlogPost: editingThread.isBlogPost ?? false,
        isPublished: editingThread.isPublished ?? false,
        isPinned: editingThread.isPinned ?? false,
        embeddedChart: editingThread.embeddedChart,
        embeddedVideo: editingThread.embeddedVideo
      };
      formDataRef.current = formData;
      return formData;
    }

    const createData = {
      title: '',
      content: '',
      excerpt: '',
      category: 'Natal Charts',
      tags: [],
      authorName: username || 'Admin User',
      isBlogPost: true,
      isPublished: false,
      isPinned: false
    };
    formDataRef.current = createData;
    return createData;
  }, [isVisible, editingPost, editingThread, username, formDataRef]);

  const handleFormChange = useCallback((formData: PostFormData) => {
    formDataRef.current = formData;
    onAdminOptionsChange(formData);
  }, [formDataRef, onAdminOptionsChange]);

  const title = editingPost ? 'Edit Post' : 'Create New Post';

  return (
    <Modal
      isOpen={isVisible}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
      isDismissable={false}
      isKeyboardDismissDisabled
      size="xl"
    >
      <ModalHeader
        title={title}
        description={editingPost ? 'Update the content and settings of this post.' : 'Write a new blog post or forum thread.'}
      />
      <ModalBody>
        {initialData && (
          <DiscussionForm
            initialData={initialData}
            onSubmit={noopSubmit}
            onCancel={onCancel}
            onAdminOptionsChange={handleFormChange}
            isLoading={isLoading}
            submitText={editingPost ? 'Update Post' : 'Create Post'}
            showBlogPostToggle={true}
            showPublishToggle={true}
            showExcerpt={true}
            showPinToggle={true}
            showSubmitButton={false}
            showAuthorField={true}
            mode={editingPost ? 'edit' : 'create'}
          />
        )}
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant="secondary"
          leadingIcon={RiDraftLine}
          onClick={() => onButtonSubmit(false)}
          disabled={isLoading}
        >
          Save Draft
        </Button>
        <Button
          variant="primary"
          leadingIcon={RiSendPlaneLine}
          onClick={() => onButtonSubmit(true)}
          disabled={isLoading}
        >
          {editingPost ? 'Update & Publish' : 'Create & Publish'}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
