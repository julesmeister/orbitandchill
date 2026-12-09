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
import DiscussionsCategorySidebar from "@/components/discussions/DiscussionsCategorySidebar";
import DiscussionsGuidelinesSection from "@/components/discussions/DiscussionsGuidelinesSection";
import DiscussionsEmptyState from "@/components/discussions/DiscussionsEmptyState";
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
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 lg:gap-6">
              <DiscussionsCategorySidebar categories={categories} selectedCategory={selectedCategory} categoryCounts={categoryCounts} onCategoryChange={handleCategoryChange} />
            {/* Content - Full width on mobile, 3/4 width on desktop */}
            <div className="col-span-1 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs lg:col-span-3">

              {/* Cache indicator - show when displaying cached data */}
              {isFromCache && !isFetchingFresh && (
                <div className="flex items-center justify-between border-b border-separator-border bg-background-secondary-default px-4 py-2 text-caption-1-regular text-text-secondary">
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
                  <DiscussionsEmptyState searchQuery={searchQuery} selectedCategory={selectedCategory} />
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


        <DiscussionsGuidelinesSection />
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