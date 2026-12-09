/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { BlogPost } from '@/types/blog';
import { FeaturedArticlesConfig } from '@/config/sectionConfigs';
import ArticleSkeleton from '@/components/reusable/ArticleSkeleton';
import { useSkeletonLoading, useStaggeredLoading } from '@/hooks/useOptimizedLoading';

interface FeaturedArticlesListProps {
  posts: BlogPost[];
  config: FeaturedArticlesConfig;
  className?: string;
  isLoading?: boolean;
}

const FeaturedArticlesList: React.FC<FeaturedArticlesListProps> = React.memo(({
  posts,
  config,
  className = '',
  isLoading = false
}) => {
  const router = useRouter();
  
  // Simplified loading - no artificial delays
  const hasData = posts.length > 0 && !isLoading;
  
  // Show skeleton only when actively loading, show content immediately when ready
  const showSkeleton = isLoading || posts.length === 0;
  const showContent = hasData;

  return (
    <div className={`space-y-6 xl:space-y-4 2xl:space-y-10 ${className}`}>
      {/* Header */}
      <div className="border-s-4 border-accent-500 ps-4 xl:ps-5 2xl:ps-8">
        <h2 className="text-title-1-semibold lg:text-display-4-semibold text-text-primary mb-2">
          {config.title}
        </h2>
        <p className="text-body-regular text-text-secondary">
          {config.subtitle}
        </p>
      </div>

      {/* Featured Posts List */}
      <div className="space-y-4">
        {showSkeleton ? (
          <ArticleSkeleton count={config.maxArticles} showImage={true} />
        ) : showContent ? (
          posts.slice(0, config.maxArticles).map((post, index) => (
          <div 
            key={post.id} 
            className="cursor-pointer rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs transition-shadow duration-200 hover:shadow-md"
            onClick={() => router.push(`/discussions/${post.slug}`)}
          >
            <div className="p-4 xl:p-5 2xl:p-8">
              <div className="flex items-start gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="mt-2 size-2 shrink-0 rounded-full bg-accent-600"></div>
                  <div className="flex-1">
                    <h3 className="text-body-semibold text-text-primary mb-2 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-body-2-regular text-text-secondary mb-3 line-clamp-2">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center">
                      <span className="text-caption-1-regular text-text-tertiary">
                        {post.author} • {post.readTime} min read
                      </span>
                    </div>
                  </div>
                </div>
                {post.imageUrl && (
                  <img 
                    src={post.imageUrl} 
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    width={80}
                    height={80}
                    className="size-20 xl:size-24 2xl:size-28 shrink-0 rounded-xl object-cover"
                  />
                )}
              </div>
            </div>
          </div>
          ))
        ) : null}
      </div>

      {/* View All Articles Button */}
      <div className="pt-4">
        <button
          onClick={() => router.push(config.viewAllRoute)}
          className="w-full rounded-xl bg-accent-600 p-3 text-body-semibold text-text-white transition-colors hover:bg-accent-700"
        >
          {config.viewAllButtonText}
        </button>
      </div>
    </div>
  );
});

FeaturedArticlesList.displayName = 'FeaturedArticlesList';

export default FeaturedArticlesList;