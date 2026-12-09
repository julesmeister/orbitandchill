/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import VoteButtons from '@/components/reusable/VoteButtons';
import { createCleanExcerpt } from '@/utils/textUtils';
import { trackDiscussionView } from '@/utils/discussionSEOTracking';

interface Discussion {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  authorId: string | null;
  author?: string;
  avatar?: string;
  category: string;
  tags: string[];
  replies: number;
  views: number;
  upvotes: number;
  downvotes: number;
  userVote?: 'up' | 'down' | null;
  isLocked: boolean;
  isPinned: boolean;
  isBlogPost: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastActivity: Date;
  embeddedChart?: any; // For image thumbnails extracted from content
}

interface DiscussionCardProps {
  discussion: Discussion;
  onVoteSuccess?: (discussionId: string, newUpvotes: number, newDownvotes: number) => void;
}

const formatTimeAgo = (date: Date) => {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return date.toLocaleDateString();
};

const formatCompactNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
};

// All categories use consistent black styling per Synapsas guidelines
const getCategoryColor = () => '#19181a'; // Synapsas black

const getContentFreshnessIndicator = (lastActivity: Date, replies: number) => {
  const now = new Date();
  const daysSinceActivity = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
  
  // Fresh content (within 7 days with activity)
  if (daysSinceActivity <= 7 || (daysSinceActivity <= 30 && replies >= 5)) {
    return { status: 'fresh', color: 'bg-green-500', text: 'Active' };
  }
  
  // Recent content (within 30 days)
  if (daysSinceActivity <= 30) {
    return { status: 'recent', color: 'bg-accent-500', text: 'Recent' };
  }
  
  // Popular evergreen content (high engagement)
  if (replies >= 15) {
    return { status: 'popular', color: 'bg-purple-500', text: 'Popular' };
  }
  
  // Older content
  return { status: 'older', color: 'bg-gray-400', text: 'Archive' };
};

const handleDiscussionClick = (discussion: Discussion) => {
  // Track discussion view for SEO analytics
  trackDiscussionView({
    id: discussion.id,
    slug: discussion.slug,
    title: discussion.title,
    category: discussion.category,
    referrer: document.referrer
  });
};

export default function DiscussionCard({ discussion, onVoteSuccess }: DiscussionCardProps) {
  // Check if we have a thumbnail image from extracted content
  const thumbnailImage = discussion.embeddedChart?.chartType === 'image' ? discussion.embeddedChart.imageUrl : null;
  
  // Get content freshness indicator for SEO
  const freshnessIndicator = getContentFreshnessIndicator(discussion.lastActivity, discussion.replies);

  return (
    <div className="relative p-4 md:p-6 hover:bg-background-secondary-hover transition-all duration-300 group">
      {/* Category indicator */}
      <div className="absolute left-0 top-4 md:top-6 w-1 h-6 md:h-8 bg-text-primary" />
      
      <div className="pl-4 md:pl-6">
        {/* Mobile/Tablet Layout */}
        <div className="lg:hidden">
          {/* Thumbnail image for mobile */}
          {thumbnailImage && (
            <div className="mb-3">
              <Link href={`/discussions/${discussion.slug || discussion.id}`}>
                <img 
                  src={thumbnailImage} 
                  alt={`Thumbnail image for discussion: ${discussion.title}`}
                  className="w-full h-32 object-cover border border-separator-border hover:opacity-90 transition-opacity"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </Link>
            </div>
          )}
          
          {/* Title and badges */}
          <div className="flex items-start gap-2 mb-3">
            {Boolean(discussion.isPinned) && (
              <svg className="w-3 h-3 text-text-primary flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 12V4a1 1 0 00-1-1H9a1 1 0 00-1 1v8H5.5a1 1 0 00-.8 1.6l6.5 8.67 6.5-8.67A1 1 0 0016.5 12H16z"/>
              </svg>
            )}
            {Boolean(discussion.isLocked) && (
              <svg className="w-3 h-3 text-text-primary flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z"/>
              </svg>
            )}
            <Link 
              href={`/discussions/${discussion.slug || discussion.id}`} 
              className="flex-1"
              onClick={() => handleDiscussionClick(discussion)}
            >
              <h3 className=" text-base md:text-lg font-bold text-text-primary hover:text-text-primary transition-colors leading-tight">
                {discussion.title}
              </h3>
            </Link>
          </div>

          {/* Excerpt - Shorter on mobile */}
          <p className="text-text-secondary mb-3 leading-relaxed text-sm">
            {createCleanExcerpt(discussion.content || discussion.excerpt, 80)}
          </p>

          {/* Author and Category row - spaced apart */}
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-xs text-text-secondary">{discussion.author}</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${freshnessIndicator.color}`} title={`Content ${freshnessIndicator.text}`} />
              <span className="px-1.5 py-0.5 text-xs font-medium text-text-primary border border-separator-border bg-background-primary-default rounded-full">
                {discussion.category.split(' ')[0]}
              </span>
            </div>
          </div>

          {/* Stats and time row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs text-text-tertiary">
              <div className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span>{formatCompactNumber(discussion.replies)}</span>
              </div>
              <span className="text-text-tertiary">{formatTimeAgo(discussion.createdAt)}</span>
            </div>
            
            {/* Mobile vote buttons - horizontal */}
            <VoteButtons
              id={discussion.id}
              upvotes={discussion.upvotes}
              downvotes={discussion.downvotes}
              userVote={discussion.userVote}
              type="discussion"
              useHook={true}
              layout="horizontal"
              showCount={true}
              size="sm"
              onVoteSuccess={(newUpvotes, newDownvotes) => {
                onVoteSuccess?.(discussion.id, newUpvotes, newDownvotes);
              }}
            />
          </div>

          {/* Tags - Only show on tablet and up */}
          <div className="hidden md:flex flex-wrap gap-1 mt-3">
            {discussion.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-text-primary text-text-white text-xs font-medium border border-separator-border rounded-full"
              >
                #{tag}
              </span>
            ))}
            {discussion.tags.length > 2 && (
              <span className="px-2 py-1 bg-background-primary-default text-text-primary text-xs font-medium border border-separator-border rounded-full">
                +{discussion.tags.length - 2}
              </span>
            )}
          </div>
        </div>

        {/* Desktop Layout - Hidden on mobile/tablet */}
        <div className="hidden lg:block">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              {/* Thumbnail image for desktop */}
              {thumbnailImage && (
                <div className="float-right ml-4 mb-2">
                  <Link href={`/discussions/${discussion.slug || discussion.id}`}>
                    <img 
                      src={thumbnailImage} 
                      alt={`Thumbnail image for discussion: ${discussion.title}`}
                      className="w-24 h-24 object-cover border border-separator-border hover:opacity-90 transition-opacity"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </Link>
                </div>
              )}
              <div className="flex items-center gap-2 mb-2">
                {Boolean(discussion.isPinned) && (
                  <svg className="w-4 h-4 text-text-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M16 12V4a1 1 0 00-1-1H9a1 1 0 00-1 1v8H5.5a1 1 0 00-.8 1.6l6.5 8.67 6.5-8.67A1 1 0 0016.5 12H16z"/>
                  </svg>
                )}
                {Boolean(discussion.isLocked) && (
                  <svg className="w-4 h-4 text-text-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z"/>
                  </svg>
                )}
                <Link 
                  href={`/discussions/${discussion.slug || discussion.id}`}
                  onClick={() => handleDiscussionClick(discussion)}
                >
                  <h3 className=" text-lg font-bold text-text-primary hover:text-text-primary transition-colors">
                    {discussion.title}
                  </h3>
                </Link>
              </div>

              {/* Meta Info */}
              <div className="flex items-center gap-3 text-sm text-text-secondary mb-3">
                <span className="font-medium">{discussion.author}</span>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${freshnessIndicator.color}`} title={`Content ${freshnessIndicator.text}`} />
                  <span className="px-2 py-1 text-xs font-medium text-text-primary border border-separator-border bg-background-primary-default rounded-full">
                    {discussion.category}
                  </span>
                </div>
                <span>•</span>
                <span>{formatTimeAgo(discussion.createdAt)}</span>
              </div>

              {/* Excerpt */}
              <p className="text-text-secondary mb-4 leading-relaxed">
                {createCleanExcerpt(discussion.content || discussion.excerpt, 150)}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {discussion.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-text-primary text-text-white text-xs font-medium border border-separator-border rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
                {discussion.tags.length > 3 && (
                  <span className="px-2 py-1 bg-background-primary-default text-text-primary text-xs font-medium border border-separator-border rounded-full">
                    +{discussion.tags.length - 3}
                  </span>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 text-sm text-text-tertiary">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>{discussion.replies} replies</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>{discussion.views} views</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Last activity {formatTimeAgo(discussion.lastActivity)}</span>
                </div>
              </div>
            </div>

            {/* Desktop Quick Actions */}
            <div className="ml-4">
              <VoteButtons
                id={discussion.id}
                upvotes={discussion.upvotes}
                downvotes={discussion.downvotes}
                userVote={discussion.userVote}
                type="discussion"
                useHook={true}
                layout="vertical"
                showCount={true}
                size="md"
                onVoteSuccess={(newUpvotes, newDownvotes) => {
                  onVoteSuccess?.(discussion.id, newUpvotes, newDownvotes);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}