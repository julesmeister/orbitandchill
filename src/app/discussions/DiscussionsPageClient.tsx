/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useUserStore } from '@/store/userStore';
// Custom analytics removed - Google Analytics tracks page views automatically
import { useDiscussions } from '@/hooks/useDiscussions';
import DiscussionsSearchFilters from '@/components/discussions/DiscussionsSearchFilters';
import MobileCategoryFilter from '@/components/discussions/MobileCategoryFilter';
import MobileSearchFilters from '@/components/discussions/MobileSearchFilters';
import DiscussionCard from '@/components/discussions/DiscussionCard';
import DiscussionsPagination from '@/components/discussions/DiscussionsPagination';
import DiscussionsLoadingState from '@/components/discussions/DiscussionsLoadingState';
import DiscussionsErrorState from '@/components/discussions/DiscussionsErrorState';
import CommunityStats from '@/components/discussions/CommunityStats';
import StatusToast from '@/components/reusable/StatusToast';
import { useCategories } from '@/hooks/useCategories';
import { useCategoryCounts } from '@/hooks/useCategoryCounts';
import { getCategoryColor } from '@/utils/categories';

export default function DiscussionsPageClient() {

  // Database-backed categories management
  const {
    categories: dbCategories,
    isLoading: categoriesLoading,
    error: categoriesError,
    fallback: categoriesFallback
  } = useCategories();
  
  // Get real category counts from the stats API
  const { categoryCounts } = useCategoryCounts();

  // Add "All Categories" to the beginning and convert to string array for compatibility
  const categories = ['All Categories', ...dbCategories.map(cat => cat.name)];

  // Custom hook for discussions data management
  const {
    discussions,
    loading,
    error,
    selectedCategory,
    sortBy,
    searchQuery,
    currentPage,
    discussionsPerPage,
    filteredDiscussions,
    sortedDiscussions,
    currentDiscussions,
    totalPages,
    totalDiscussions,
    refreshDiscussions,
    forceRefresh,
    handleCategoryChange,
    handleSearchChange,
    handleSortChange,
    handlePageChange,
    updateDiscussionVotes,
    // Cache state
    isFromCache,
    isFetchingFresh,
    cacheAge,
  } = useDiscussions();

  // Track discussions data for analytics
  useEffect(() => {
    if (discussions.length > 0) {
      // Analytics tracking could go here if needed
    }
  }, [discussions]);

  // Toast state for background refresh notifications
  const [showToast, setShowToast] = useState(false);

  // User store integration
  const { user, ensureAnonymousUser, loadProfile } = useUserStore();

  // Load user profile on mount
  useEffect(() => {
    const initUser = async () => {
      await loadProfile();
      const currentUser = useUserStore.getState().user;
      if (!currentUser) {
        await ensureAnonymousUser();
      }
    };
    initUser();
  }, []); // Remove dependencies to prevent infinite loop - run only once

  // Show/hide toast based on background refresh state
  useEffect(() => {
    if (isFetchingFresh && isFromCache) {
      setShowToast(true);
    } else if (!isFetchingFresh && showToast) {
      // Hide toast after fresh data is loaded
      setTimeout(() => setShowToast(false), 2000);
    }
  }, [isFetchingFresh, isFromCache, showToast]);

  // Track page view analytics (client-side only)
  useEffect(() => {
    // Page view tracking removed - Google Analytics handles this automatically
  }, []);





  // Initial loading state (no cached data)
  if (loading && !isFromCache) {
    return <DiscussionsLoadingState />;
  }

  // Error state
  if (error) {
    return <DiscussionsErrorState error={error} onRetry={refreshDiscussions} />;
  }

  return (
    <div className="bg-background-primary-default">

      {/* Mobile Search Filters */}
      <MobileSearchFilters
        searchQuery={searchQuery}
        sortBy={sortBy}
        loading={loading}
        onSearchChange={handleSearchChange}
        onSortChange={handleSortChange}
        onRefresh={refreshDiscussions}
      />

      {/* Mobile Category Filter */}
      <MobileCategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        discussions={discussions}
        categoryCounts={categoryCounts}
      />

      {/* Desktop Search Section */}
      <div className="hidden lg:block">
        <DiscussionsSearchFilters
          searchQuery={searchQuery}
          sortBy={sortBy}
          loading={loading}
          onSearchChange={handleSearchChange}
          onSortChange={handleSortChange}
          onRefresh={() => {
            // Clear cache and force full refresh with loading state
            if (typeof window !== 'undefined') {
              localStorage.removeItem('discussions_cache_v3');
            }
            refreshDiscussions();
          }}
        />
      </div>

      {/* Main Content Section */}
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
        <section className="px-4 lg:px-6 xl:px-12 2xl:px-20 py-4 lg:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-0">
            {/* Desktop Sidebar - Hidden on mobile */}
            <div className="hidden lg:block lg:col-span-1 border border-separator-border bg-background-primary-default">
              <div className="p-4 border-b border-separator-border">
                <h3 className=" text-base font-bold text-text-primary">Categories</h3>
              </div>
              <div className="divide-y divide-separator-border">
                {categories.map((category) => {
                  // Use real counts from the stats API
                  const categoryCount = categoryCounts[category] || 0;

                  return (
                    <button
                      key={category}
                      onClick={() => handleCategoryChange(category)}
                      className={`w-full text-left px-4 py-3 transition-all duration-200 flex items-center justify-between group relative ${selectedCategory === category
                        ? 'bg-black text-text-white'
                        : 'text-text-primary hover:pl-6'
                        }`}
                    >
                      {/* Animated accent bar on hover */}
                      {selectedCategory !== category && (
                        <div
                          className="absolute left-0 top-0 w-1 h-0 group-hover:h-full transition-all duration-300"
                          style={{ backgroundColor: getCategoryColor(category) }}
                        />
                      )}

                      <span className="font-medium text-sm">{category}</span>
                      <span className={`text-xs px-2 py-1 border ${selectedCategory === category
                        ? 'border-white text-text-white'
                        : 'border-separator-border text-text-primary'
                        }`}>
                        {categoryCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Community Stats */}
              <CommunityStats />
            </div>

            {/* Content - Full width on mobile, 3/4 width on desktop */}
            <div className="col-span-1 lg:col-span-3 border border-separator-border lg:border-t lg:border-r lg:border-b bg-background-primary-default">

              {/* Cache indicator - show when displaying cached data */}
              {isFromCache && !isFetchingFresh && (
                <div className="px-4 py-2 bg-background-secondary-default border-b border-separator-border text-xs text-text-secondary flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Showing cached discussions ({cacheAge})</span>
                  </div>
                  <button
                    onClick={forceRefresh}
                    className="text-accent-600 hover:text-accent-800 font-medium transition-colors"
                  >
                    Refresh now
                  </button>
                </div>
              )}
              {currentDiscussions.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="max-w-md mx-auto">
                    <svg className="w-16 h-16 mx-auto text-black/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <h3 className=" text-xl font-bold text-text-primary mb-2">
                      No discussions found
                    </h3>
                    <p className="text-text-secondary mb-4">
                      {searchQuery || selectedCategory !== "All Categories"
                        ? "Try adjusting your search or category filter."
                        : "Database is connected and ready for discussions!"
                      }
                    </p>
                    <Link
                      href="/discussions/new"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-accent-600 text-text-white font-semibold border-2 border-separator-border transition-all duration-300 hover:-translate-y-0.5"
                    >
                      Start the First Discussion
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-separator-border">
                  {currentDiscussions.map((discussion) => (
                    <DiscussionCard
                      key={discussion.id}
                      discussion={discussion}
                      onVoteSuccess={updateDiscussionVotes}
                    />
                  ))}
                </div>
              )}

              {/* Pagination */}
              <DiscussionsPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalDiscussions}
                itemsPerPage={discussionsPerPage}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        </section>
      </div>


      {/* Community Guidelines Section */}
      <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
        <section className="px-6 md:px-12 lg:px-20 py-10" style={{ backgroundColor: 'var(--color-brand-lavender)' }}>
          <div className="text-center">
            <h2 className=" text-3xl font-bold text-text-primary mb-4">
              Community Guidelines
            </h2>
            <p className=" text-lg text-text-secondary mb-8 max-w-2xl mx-auto">
              Help us maintain a welcoming and respectful community for all astrology enthusiasts
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-background-primary-default border border-separator-border">
                <div className="w-10 h-10 bg-text-primary text-text-white flex items-center justify-center mb-3 mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <h3 className=" text-base font-bold text-text-primary mb-2">Be Respectful</h3>
                <p className="text-text-secondary text-sm">Treat all members with kindness and respect, regardless of their level of astrological knowledge.</p>
              </div>

              <div className="p-4 bg-background-primary-default border border-separator-border">
                <div className="w-10 h-10 bg-text-primary text-text-white flex items-center justify-center mb-3 mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className=" text-base font-bold text-text-primary mb-2">Share Knowledge</h3>
                <p className="text-text-secondary text-sm">Share your insights and experiences to help others learn and grow in their astrological journey.</p>
              </div>

              <div className="p-4 bg-background-primary-default border border-separator-border">
                <div className="w-10 h-10 bg-text-primary text-text-white flex items-center justify-center mb-3 mx-auto">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className=" text-base font-bold text-text-primary mb-2">Stay On Topic</h3>
                <p className="text-text-secondary text-sm">Keep discussions focused on astrology and related topics to maintain the quality of our community.</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4">
              <Link
                href="/community/guidelines"
                className="inline-flex items-center gap-3 px-8 py-4 bg-accent-600 text-text-white font-semibold border-2 border-separator-border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/25"
              >
                Read Full Guidelines
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 px-8 py-4 bg-transparent text-text-primary font-semibold border-2 border-separator-border transition-all duration-300 hover:bg-accent-600 hover:text-text-white hover:-translate-y-0.5"
              >
                Report an Issue
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Background refresh status toast */}
      <StatusToast
        title={isFetchingFresh ? "Refreshing Discussions" : "Discussions Updated"}
        message={isFetchingFresh ? `Loading latest discussions... (cached ${cacheAge})` : "Fresh data loaded successfully!"}
        status={isFetchingFresh ? "loading" : "success"}
        isVisible={showToast}
        onHide={() => setShowToast(false)}
        duration={isFetchingFresh ? 0 : 2000}
      />
    </div>
  );
}