/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiCheckLine, RiCloseLine, RiDraggable } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { useState, useMemo } from 'react';
import { useAdminStore } from '@/store/adminStore';
import { useCategories } from '@/hooks/useCategories';
import { cx } from '@/utils/cx';
import StatusToast from '../reusable/StatusToast';
interface Thread {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  authorId: string;
  authorName: string;
  preferredAvatar?: string;
  slug?: string;
  isBlogPost: boolean;
  isPublished: boolean;
  isPinned: boolean;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  views: number;
  likes: number;
  comments: number;
  upvotes: number;
  downvotes: number;
  replies: number;
  featuredImage?: string;
  category: string;
  embeddedChart?: any;
  embeddedVideo?: any;
}

interface UncategorizedPostsManagerProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function UncategorizedPostsManager({ isVisible, onClose }: UncategorizedPostsManagerProps) {
  const threads = useAdminStore((s) => s.threads);
  const updateThread = useAdminStore((s) => s.updateThread);
  const { categories } = useCategories();
  const [draggedPost, setDraggedPost] = useState<Thread | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    show: boolean;
    title: string;
    message: string;
    status: 'loading' | 'success' | 'error' | 'info';
  }>({
    show: false,
    title: '',
    message: '',
    status: 'info'
  });

  const { uncategorizedPosts, groupedPosts } = useMemo(() => {
    const dbCategoryNames = new Set(categories.map(cat => cat.name));

    // Posts whose category is not in the database
    const uncategorized = threads.filter((thread: Thread) =>
      !dbCategoryNames.has(thread.category) && thread.category !== 'All Categories'
    );

    // Grouped by their current category
    const grouped = uncategorized.reduce((acc, post) => {
      if (!acc[post.category]) {
        acc[post.category] = [];
      }
      acc[post.category].push(post);
      return acc;
    }, {} as Record<string, Thread[]>);

    return { uncategorizedPosts: uncategorized, groupedPosts: grouped };
  }, [threads, categories]);

  const targetCategories = useMemo(
    () => categories.filter(cat => cat.name !== 'All Categories'),
    [categories]
  );

  const handleDragStart = (e: React.DragEvent, post: Thread) => {
    setDraggedPost(post);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', post.id);
  };

  const handleDragEnd = () => {
    setDraggedPost(null);
    setDropTarget(null);
  };

  const handleDragOver = (e: React.DragEvent, categoryName: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropTarget(categoryName);
  };

  const handleDragLeave = () => {
    setDropTarget(null);
  };

  const handleDrop = async (e: React.DragEvent, targetCategory: string) => {
    e.preventDefault();
    
    if (!draggedPost) return;

    // Show loading toast
    setToast({
      show: true,
      title: 'Moving Post',
      message: `Moving "${draggedPost.title}" to "${targetCategory}"...`,
      status: 'loading'
    });

    try {
      // Update the post's category (one category per post)
      const updatedData = {
        title: draggedPost.title,
        slug: draggedPost.slug,
        content: draggedPost.content,
        excerpt: draggedPost.excerpt,
        category: targetCategory, // Replace with new category (one category only)
        tags: draggedPost.tags,
        authorId: draggedPost.authorId,
        authorName: draggedPost.authorName,
        preferredAvatar: draggedPost.preferredAvatar,
        isBlogPost: draggedPost.isBlogPost,
        isPublished: draggedPost.isPublished,
        isPinned: draggedPost.isPinned,
        isLocked: draggedPost.isLocked ?? false
      };

      await updateThread(draggedPost.id, updatedData);
      
      // Show success toast
      setToast({
        show: true,
        title: 'Post Moved Successfully',
        message: `"${draggedPost.title}" has been moved to "${targetCategory}" category.`,
        status: 'success'
      });
      
    } catch (error) {
      console.error('Error updating post category:', error);
      
      // Show error toast
      setToast({
        show: true,
        title: 'Move Failed',
        message: `Failed to move post to "${targetCategory}". Please try again.`,
        status: 'error'
      });
    }

    setDraggedPost(null);
    setDropTarget(null);
  };

  if (!isVisible || uncategorizedPosts.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-title-3-semibold text-text-primary">
            Uncategorized Posts Manager
          </h3>
          <p className="text-body-2-regular text-text-secondary">
            {uncategorizedPosts.length} posts with categories not found in database.
            Drag them to proper categories below. <strong className="text-body-2-semibold text-text-primary">Each post can only have one category.</strong>
          </p>
        </div>
        <Button
          variant="secondary"
          size="small"
          iconOnly
          leadingIcon={RiCloseLine}
          aria-label="Close manager"
          onClick={onClose}
          title="Close manager"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h4 className="text-headline-medium text-text-primary">Posts to Categorize</h4>
          <div className="flex flex-col gap-2">
            {Object.entries(groupedPosts).map(([categoryName, posts]) => (
              <div key={categoryName} className="flex flex-col gap-2 rounded-xl border border-border-button-default bg-background-secondary-default p-3">
                <div className="flex items-center gap-2 text-body-2-medium text-text-secondary">
                  <span>Current category: &quot;{categoryName}&quot;</span>
                  <Counter color="neutral">{posts.length} posts</Counter>
                </div>
                <ul className="flex flex-col gap-1">
                  {posts.map((post) => (
                    <li
                      key={post.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, post)}
                      onDragEnd={handleDragEnd}
                      className={cx(
                        'flex cursor-move items-center gap-2 rounded-lg border border-separator-border bg-background-primary-default p-2 transition-colors hover:border-border-button-hover',
                        draggedPost?.id === post.id && 'opacity-50'
                      )}
                      title="Drag to move to a proper category (replaces current category)"
                    >
                      <RiDraggable aria-hidden className="size-4 shrink-0 text-foreground-icon-tertiary" />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-body-2-medium text-text-primary">{post.title}</span>
                        <span className="text-caption-1-medium text-text-tertiary">
                          {post.isBlogPost ? 'Blog' : 'Forum'} • {post.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h4 className="text-headline-medium text-text-primary">Database Categories</h4>
          <ul className="flex flex-col gap-2">
            {targetCategories.map((category) => {
              const isTarget = dropTarget === category.name;
              return (
                <li
                  key={category.id}
                  onDragOver={(e) => handleDragOver(e, category.name)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, category.name)}
                  className={cx(
                    'flex flex-col gap-2 rounded-xl border border-dashed p-3 transition-colors duration-200',
                    isTarget
                      ? 'border-border-focus-ring bg-background-secondary-hover'
                      : 'border-border-button-default bg-background-primary-default hover:border-border-button-hover'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {/* Swatch shows the category's stored colour value (user data, not a theme colour) */}
                    <span
                      aria-hidden
                      className="size-4 shrink-0 rounded-full border border-separator-border"
                      style={{ backgroundColor: category.color }}
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="text-body-medium text-text-primary">{category.name}</span>
                      {category.description && (
                        <span className="text-caption-1-medium text-text-tertiary">{category.description}</span>
                      )}
                    </div>
                    {category.usageCount > 0 && (
                      <Counter color="neutral">{category.usageCount} posts</Counter>
                    )}
                  </div>
                  {isTarget && (
                    <span className="text-body-2-medium text-text-primary">
                      Drop here to move to &quot;{category.name}&quot;
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {uncategorizedPosts.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <RiCheckLine aria-hidden className="size-8 text-foreground-icon-tertiary" />
          <p className="text-body-regular text-text-secondary">All posts are properly categorized!</p>
        </div>
      )}

      <StatusToast
        title={toast.title}
        message={toast.message}
        status={toast.status}
        isVisible={toast.show}
        onHide={() => setToast(prev => ({ ...prev, show: false }))}
        duration={toast.status === 'success' ? 3000 : toast.status === 'error' ? 5000 : 0}
      />
    </section>
  );
}