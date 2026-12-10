/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAdminStore } from '@/store/adminStore';
import ConfirmationModal from '../reusable/ConfirmationModal';
import StatusToast from '../reusable/StatusToast';
import UncategorizedPostsManager from './UncategorizedPostsManager';
import PostsHeader from './posts/PostsHeader';
import CategoryManager from './posts/CategoryManager';
import PostsFilters from './posts/PostsFilters';
import BulkActionsBar from './posts/BulkActionsBar';
import PostFormModal from './posts/PostFormModal';
import PostsList from './posts/PostsList';
import { usePostsManagement } from '@/hooks/usePostsManagement';
import { useBulkOperations } from '@/hooks/useBulkOperations';
import { useUserStore } from '@/store/userStore';
import { useAdminStats } from '@/hooks/useAdminStats';
import type { PostFormData, PostsFilter, Thread, ToastState } from './posts/types';

interface PostsTabProps {
  isLoading: boolean;
}

const INITIAL_TOAST: ToastState = {
  show: false,
  title: '',
  message: '',
  status: 'info'
};

export default function PostsTab({ isLoading }: PostsTabProps) {
  const loadThreads = useAdminStore((s) => s.loadThreads);
  const totalThreads = useAdminStore((s) => s.totalThreads);
  const storeTotalPages = useAdminStore((s) => s.totalPages);
  const { stats } = useAdminStats();
  const user = useUserStore((s) => s.user);

  const {
    threads,
    showCreateForm,
    editingPost,
    formDataRef,
    postToDelete,
    showDeleteConfirm,
    handleFormSubmit,
    handleAdminOptionsSave,
    handleEdit,
    handleDeletePost,
    confirmDelete,
    cancelDelete,
    handleTogglePin,
    handleCancel,
    handleCreatePost,
  } = usePostsManagement();

  const {
    selectedPosts,
    showBulkActions,
    showBulkDeleteConfirm,
    handleSelectPost,
    handleSelectAll,
    handleClearSelection,
    handleBulkDelete,
    confirmBulkDelete,
    cancelBulkDelete,
    handleBulkPublish,
    handleBulkUnpublish,
    handleBulkFeature,
    handleBulkUnfeature,
    clearSelectionsOnFilterChange
  } = useBulkOperations();

  const [filter, setFilter] = useState<PostsFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [postsPerPage, setPostsPerPage] = useState(10);
  const [timeUpdateTrigger, setTimeUpdateTrigger] = useState(0);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [showUncategorizedManager, setShowUncategorizedManager] = useState(false);
  const [toast, setToast] = useState<ToastState>(INITIAL_TOAST);

  const handleRefresh = useCallback(async () => {
    setToast({
      show: true,
      title: 'Refreshing Posts',
      message: 'Loading latest posts...',
      status: 'loading'
    });

    try {
      await loadThreads({ forceRefresh: true });
      setToast({
        show: true,
        title: 'Posts Refreshed',
        message: 'Successfully loaded latest posts',
        status: 'success'
      });
    } catch (error) {
      setToast({
        show: true,
        title: 'Refresh Failed',
        message: 'Failed to refresh posts. Please try again.',
        status: 'error'
      });
    }
  }, [loadThreads]);

  useEffect(() => {
    if (threads.length === 0) {
      loadThreads();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update relative times every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeUpdateTrigger(prev => prev + 1);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Use real stats from the admin stats API
  const totalCounts = useMemo(() => ({
    blogPosts: stats.blogPosts,
    forumThreads: stats.forumThreads,
    published: stats.published,
    total: stats.total
  }), [stats.blogPosts, stats.forumThreads, stats.published, stats.total]);

  const handleFilterChange = useCallback((newFilter: PostsFilter) => {
    setFilter(newFilter);
    setCurrentPage(1);
    clearSelectionsOnFilterChange();
    loadThreads({ page: 1, limit: postsPerPage, filter: newFilter });
  }, [clearSelectionsOnFilterChange, loadThreads, postsPerPage]);

  const handlePostsPerPageChange = useCallback((newPostsPerPage: number) => {
    setPostsPerPage(newPostsPerPage);
    setCurrentPage(1);
    clearSelectionsOnFilterChange();
    loadThreads({ page: 1, limit: newPostsPerPage, filter });
  }, [clearSelectionsOnFilterChange, loadThreads, filter]);

  // Server-side pagination: fetch the requested page
  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
    clearSelectionsOnFilterChange();
    loadThreads({ page: newPage, limit: postsPerPage, filter });
  }, [clearSelectionsOnFilterChange, loadThreads, postsPerPage, filter]);

  const handleButtonSubmit = useCallback(async (shouldPublish: boolean) => {
    await handleFormSubmit(formDataRef.current || {} as PostFormData, shouldPublish, setToast);
  }, [handleFormSubmit, formDataRef]);

  const toggleCategoryManager = useCallback(() => setShowCategoryManager(prev => !prev), []);
  const toggleUncategorizedManager = useCallback(() => setShowUncategorizedManager(prev => !prev), []);
  const closeUncategorizedManager = useCallback(() => setShowUncategorizedManager(false), []);
  const hideToast = useCallback(() => setToast(prev => ({ ...prev, show: false })), []);

  const bulkPublish = useCallback(() => handleBulkPublish(setToast), [handleBulkPublish]);
  const bulkUnpublish = useCallback(() => handleBulkUnpublish(setToast), [handleBulkUnpublish]);
  const bulkFeature = useCallback(() => handleBulkFeature(setToast), [handleBulkFeature]);
  const bulkUnfeature = useCallback(() => handleBulkUnfeature(setToast), [handleBulkUnfeature]);

  // Threads arrive filtered and paginated from the API; only order them newest first.
  // Sorted copy so the store's array is not mutated in place.
  const currentPosts = useMemo(
    () => [...threads].sort((a: Thread, b: Thread) => {
      const aDate = new Date(a.updatedAt || a.createdAt);
      const bDate = new Date(b.updatedAt || b.createdAt);
      return bDate.getTime() - aDate.getTime();
    }),
    [threads]
  );

  const totalPages = storeTotalPages || Math.ceil(totalThreads / postsPerPage);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;

  return (
    <div className="flex flex-col gap-4">
      <PostsHeader
        threads={threads}
        totalCounts={totalCounts}
        onCategoryManagerToggle={toggleCategoryManager}
        onUncategorizedManagerToggle={toggleUncategorizedManager}
        onCreatePost={handleCreatePost}
        onRefresh={handleRefresh}
        timeTick={timeUpdateTrigger}
      />

      <CategoryManager
        isVisible={showCategoryManager}
        onToast={setToast}
      />

      {showUncategorizedManager && (
        <UncategorizedPostsManager
          isVisible={showUncategorizedManager}
          onClose={closeUncategorizedManager}
        />
      )}

      {showBulkActions && (
        <BulkActionsBar
          selectedCount={selectedPosts.size}
          selectedPosts={selectedPosts}
          threads={threads}
          onClearSelection={handleClearSelection}
          onBulkPublish={bulkPublish}
          onBulkUnpublish={bulkUnpublish}
          onBulkFeature={bulkFeature}
          onBulkUnfeature={bulkUnfeature}
          onBulkDelete={handleBulkDelete}
        />
      )}

      <PostsFilters
        threads={threads}
        currentFilter={filter}
        onFilterChange={handleFilterChange}
      />

      <PostFormModal
        isVisible={showCreateForm}
        isLoading={isLoading}
        editingPost={editingPost}
        threads={threads}
        formDataRef={formDataRef}
        onCancel={handleCancel}
        onAdminOptionsChange={handleAdminOptionsSave}
        onButtonSubmit={handleButtonSubmit}
        user={user}
      />

      <PostsList
        filteredThreads={threads}
        currentPosts={currentPosts}
        threads={threads}
        currentPage={currentPage}
        totalPages={totalPages}
        postsPerPage={postsPerPage}
        indexOfFirstPost={indexOfFirstPost}
        indexOfLastPost={indexOfLastPost}
        totalThreads={totalThreads}
        filter={filter}
        isLoading={isLoading}
        selectedPosts={selectedPosts}
        onSelectAll={handleSelectAll}
        onSelectPost={handleSelectPost}
        onEdit={handleEdit}
        onDelete={handleDeletePost}
        onTogglePin={handleTogglePin}
        onPageChange={handlePageChange}
        onPostsPerPageChange={handlePostsPerPageChange}
        timeTick={timeUpdateTrigger}
      />

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        title="Delete Post"
        message={
          postToDelete
            ? `Are you sure you want to delete this ${postToDelete.isBlogPost ? 'blog post' : 'forum thread'}: "${
                postToDelete.title.length > 60
                  ? postToDelete.title.substring(0, 60) + '...'
                  : postToDelete.title
              }"? This action cannot be undone.`
            : 'Are you sure you want to delete this post?'
        }
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonClass="danger"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        autoClose={15}
      />

      <ConfirmationModal
        isOpen={showBulkDeleteConfirm}
        title="Delete Multiple Posts"
        message={
          `Are you sure you want to delete ${selectedPosts.size} selected post${selectedPosts.size !== 1 ? 's' : ''}? This action cannot be undone and will permanently remove all selected posts.`
        }
        confirmText={`Delete ${selectedPosts.size} Post${selectedPosts.size !== 1 ? 's' : ''}`}
        cancelText="Cancel"
        confirmButtonClass="danger"
        onConfirm={confirmBulkDelete}
        onCancel={cancelBulkDelete}
        autoClose={15}
      />

      <StatusToast
        title={toast.title}
        message={toast.message}
        status={toast.status}
        isVisible={toast.show}
        onHide={hideToast}
        duration={toast.status === 'success' ? 3000 : toast.status === 'error' ? 5000 : 0}
      />
    </div>
  );
}
