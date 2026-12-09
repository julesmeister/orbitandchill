/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { formatRelativeTime } from '@/utils/dateFormatting';

interface Thread {
  id: string;
  isBlogPost: boolean;
  isPublished: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TotalCounts {
  blogPosts: number;
  forumThreads: number;
  published: number;
  total: number;
}

interface PostsHeaderProps {
  threads: Thread[];
  totalCounts: TotalCounts;
  onCategoryManagerToggle: () => void;
  onUncategorizedManagerToggle: () => void;
  onCreatePost: () => void;
  onRefresh: () => void;
}

export default function PostsHeader({
  threads,
  totalCounts,
  onCategoryManagerToggle,
  onUncategorizedManagerToggle,
  onCreatePost,
  onRefresh
}: PostsHeaderProps) {
  // Use totalCounts for accurate statistics instead of current page threads
  const { blogPosts: blogPostsCount, forumThreads: forumThreadsCount, published: publishedCount } = totalCounts;

  // Helper function for most recent thread calculation
  const getMostRecentActivity = () => {
    if (threads.length === 0) return null;
    const mostRecentThread = threads.reduce((latest, current) => 
      new Date(current.updatedAt || current.createdAt) > new Date(latest.updatedAt || latest.createdAt) ? current : latest
    );
    return formatRelativeTime(mostRecentThread.updatedAt || mostRecentThread.createdAt);
  };

  // Action buttons configuration
  const actionButtons = [
    {
      onClick: onCategoryManagerToggle,
      bgColor: 'bg-[var(--color-brand-yellow)]',
      hoverColor: 'hover:bg-[#e8d650]',
      gradientColor: 'via-yellow-200/30',
      title: 'Manage Categories',
      icon: 'M19 11H5m14-7H5m14 14H5',
      fullText: 'Categories',
      shortText: 'Cat.'
    },
    {
      onClick: onUncategorizedManagerToggle,
      bgColor: 'bg-[var(--color-brand-green)]',
      hoverColor: 'hover:bg-[#4aa384]',
      gradientColor: 'via-green-200/30',
      title: 'Manage Uncategorized Posts',
      icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
      fullText: 'Organize',
      shortText: 'Org.'
    },
    {
      onClick: onRefresh,
      bgColor: 'bg-[#a78bfa]',
      hoverColor: 'hover:bg-[#9577e7]',
      gradientColor: 'via-purple-200/30',
      title: 'Refresh Posts List',
      icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
      fullText: 'Refresh',
      shortText: 'Refresh'
    },
    {
      onClick: onCreatePost,
      bgColor: 'bg-[var(--color-brand-sky)]',
      hoverColor: 'hover:bg-[#5ac8ec]',
      gradientColor: 'via-blue-200/30',
      title: 'Create New Post',
      icon: 'M12 4v16m8-8H4',
      fullText: 'Create New Post',
      shortText: 'Create',
      extraPadding: true
    }
  ];

  // Statistics cards configuration
  const statsCards = [
    {
      value: blogPostsCount,
      label: 'Blog Posts',
      bgGradient: 'from-[#6bdbff]/20 to-[#6bdbff]/10',
      borderColor: 'border-[#6bdbff]/30',
      indicatorColor: 'bg-[var(--color-brand-sky)]',
      iconColor: 'text-[#6bdbff]',
      icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z'
    },
    {
      value: forumThreadsCount,
      label: 'Forum Threads',
      bgGradient: 'from-[#51bd94]/20 to-[#51bd94]/10',
      borderColor: 'border-[#51bd94]/30',
      indicatorColor: 'bg-[var(--color-brand-green)]',
      iconColor: 'text-[#51bd94]',
      icon: 'M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z'
    },
    {
      value: publishedCount,
      label: 'Published',
      bgGradient: 'from-[#ff91e9]/20 to-[#ff91e9]/10',
      borderColor: 'border-[#ff91e9]/30',
      indicatorColor: 'bg-[var(--color-brand-pink)]',
      iconColor: 'text-[#ff91e9]',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    {
      value: getMostRecentActivity() || '—',
      label: threads.length > 0 ? 'Last Activity' : 'No Activity',
      bgGradient: 'from-gray-100 to-gray-50',
      borderColor: 'border-separator-border',
      indicatorColor: 'bg-gray-400',
      iconColor: 'text-text-tertiary',
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
    }
  ];

  return (
    <div className="bg-background-primary-default border border-separator-border">
      {/* Header Section */}
      <div className="p-3 lg:p-4 xl:p-3 border-b border-separator-border">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 xl:gap-2">
          <div className="flex-1">
            <h2 className="text-xl lg:text-2xl xl:text-xl font-bold text-text-primary mb-1 xl:mb-0.5">
              Posts & Threads
            </h2>
            <p className="text-xs text-text-secondary xl:hidden lg:block">
              Manage content and categories
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 xl:gap-1.5">
            {actionButtons.map((button, index) => (
              <button
                key={index}
                onClick={button.onClick}
                className={`group relative ${button.bgColor} text-text-primary px-3 ${button.extraPadding ? 'lg:px-4' : ''} xl:px-${button.extraPadding ? '3' : '2.5'} py-2 xl:py-1.5 text-sm xl:text-xs font-medium ${button.hoverColor} transition-all duration-200 border border-separator-border overflow-hidden`}
                title={button.title}
              >
                <div className={`absolute inset-0 bg-gradient-to-r from-transparent ${button.gradientColor} to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700`}></div>
                <div className="relative flex items-center space-x-1.5 xl:space-x-1">
                  <svg className="w-4 h-4 xl:w-3.5 xl:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={button.icon} />
                  </svg>
                  <span className="hidden sm:inline">{button.fullText}</span>
                  <span className="sm:hidden">{button.shortText}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="p-3 lg:p-4 xl:p-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 xl:gap-2">
          {statsCards.map((card, index) => (
            <div key={index} className={`bg-gradient-to-br ${card.bgGradient} border ${card.borderColor} p-3 xl:p-2 rounded`}>
              <div className="flex items-center justify-between mb-1 xl:mb-0.5">
                <div className={`w-2 h-2 ${card.indicatorColor} rounded-full`}></div>
                <svg className={`w-4 h-4 xl:w-3 xl:h-3 ${card.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} />
                </svg>
              </div>
              <div className="text-xl xl:text-lg font-bold text-text-primary">
                {card.value}
              </div>
              <div className="text-xs text-text-secondary">{card.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}