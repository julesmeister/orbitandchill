/* eslint-disable @typescript-eslint/no-unused-vars */

import { RiCalendarLine, RiLineChartLine, RiPriceTag3Line, RiSearchLine } from "@remixicon/react";
import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

import { BlogCategory, BlogFilters } from '@/types/blog';
import { POPULAR_TAGS } from '@/constants/blog';
import { createCategoryUrl, extractCategoryIdFromSlug } from '@/utils/categorySlugUtils';

interface BlogSidebarProps {
  filters: BlogFilters;
  onFiltersChange: (filters: BlogFilters) => void;
  categories: BlogCategory[];
  popularPosts?: Array<{
    id: string;
    title: string;
    slug: string;
    viewCount: number;
  }>;
  recentPosts?: Array<{
    id: string;
    title: string;
    slug: string;
    publishedAt: Date;
  }>;
}

const BlogSidebar: React.FC<BlogSidebarProps> = ({
  filters,
  onFiltersChange,
  categories,
  popularPosts = [],
  recentPosts = []
}) => {
  const router = useRouter();
  const pathname = usePathname();

  // Detect current category from URL
  const getCurrentCategoryId = (): string => {
    if (pathname.startsWith('/blog/category/')) {
      const urlSlug = pathname.replace('/blog/category/', '');
      const categoryId = extractCategoryIdFromSlug(urlSlug);
      return categoryId || 'all';
    }
    return 'all';
  };

  const currentCategoryId = getCurrentCategoryId();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, searchQuery: e.target.value });
  };

  const handleCategoryClick = (categoryId: string, categoryName: string) => {
    if (categoryId === 'all') {
      router.push('/blog');
    } else {
      const url = createCategoryUrl(categoryId, categoryName);
      router.push(url);
    }
  };

  const handleTagClick = (tag: string) => {
    const currentTags = filters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    
    onFiltersChange({ ...filters, tags: newTags });
  };

  return (
    <aside className="space-y-8">
      {/* Search Box */}
      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          <RiSearchLine className="w-5 h-5 mr-2" />
          Search Posts
        </h3>
        <div className="relative">
          <input
            type="text"
            placeholder="Search blog posts..."
            value={filters.searchQuery || ''}
            onChange={handleSearchChange}
            className="w-full px-4 py-2 border border-border-button-default rounded-none focus:outline-none focus:border-border-focus-ring transition-colors duration-200"
          />
          <RiSearchLine className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
        </div>
      </div>

      {/* Categories */}
      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
        <h3 className="text-lg font-bold mb-4">Categories</h3>
        <ul className="space-y-2">
          {categories.map((category) => (
            <li key={category.id}>
              <button
                onClick={() => handleCategoryClick(category.id, category.name)}
                className={`w-full text-left px-3 py-2 rounded-none border transition-colors duration-200 ${
                  currentCategoryId === category.id
                    ? 'bg-text-primary text-text-white border-separator-border'
                    : 'bg-background-primary-default text-text-secondary border-border-button-default hover:border-border-button-hover'
                }`}
              >
                <span className="flex justify-between items-center">
                  <span>{category.name}</span>
                  <span className="text-sm">({category.postCount})</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Popular Tags */}
      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
        <h3 className="text-lg font-bold mb-4 flex items-center">
          <RiPriceTag3Line className="w-5 h-5 mr-2" />
          Popular Tags
        </h3>
        <div className="flex flex-wrap gap-2">
          {POPULAR_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => handleTagClick(tag)}
              className={`px-3 py-1 text-sm border rounded-sm transition-colors duration-200 ${
                filters.tags?.includes(tag)
                  ? 'bg-text-primary text-text-white border-separator-border'
                  : 'bg-background-primary-default text-text-secondary border-border-button-default hover:border-border-button-hover'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Popular Posts */}
      {popularPosts.length > 0 && (
        <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
          <h3 className="text-lg font-bold mb-4 flex items-center">
            <RiLineChartLine className="w-5 h-5 mr-2" />
            Popular Posts
          </h3>
          <ul className="space-y-3">
            {popularPosts.map((post, index) => (
              <li key={post.id} className="pb-3 border-b border-separator-border last:border-0 last:pb-0">
                <a
                  href={`/discussions/${post.slug}`}
                  className="group"
                >
                  <span className="text-sm font-bold text-text-tertiary mr-2">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span className="text-sm text-text-secondary group-hover:text-accent-600 transition-colors duration-200">
                    {post.title}
                  </span>
                  <span className="block text-xs text-text-tertiary mt-1 ml-7">
                    {post.viewCount.toLocaleString()} views
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recent Posts */}
      {recentPosts.length > 0 && (
        <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
          <h3 className="text-lg font-bold mb-4 flex items-center">
            <RiCalendarLine className="w-5 h-5 mr-2" />
            Recent Posts
          </h3>
          <ul className="space-y-3">
            {recentPosts.map((post) => (
              <li key={post.id} className="pb-3 border-b border-separator-border last:border-0 last:pb-0">
                <a
                  href={`/discussions/${post.slug}`}
                  className="block group"
                >
                  <span className="text-sm text-text-secondary group-hover:text-accent-600 transition-colors duration-200">
                    {post.title}
                  </span>
                  <span className="text-xs text-text-tertiary mt-1 block">
                    {new Date(post.publishedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

    </aside>
  );
};

export default BlogSidebar;