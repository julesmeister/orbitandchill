/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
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
import { RiTimeLine } from "@remixicon/react";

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
    <div className="bg-background-full">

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
            <div className="col-span-1 overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs lg:col-span-3">
              <div className="border-b border-separator-border px-5 py-5 sm:px-6">
                <h2 className="text-title-3-semibold text-text-primary">{selectedCategory === "All Categories" ? "All discussions" : selectedCategory}</h2>
                <p className="mt-1 text-body-2-regular text-text-secondary">Browse the latest conversations.</p>
              </div>

              {/* Cache indicator - show when displaying cached data */}
              {isFromCache && !isFetchingFresh && (
                <div className="flex items-center justify-between border-b border-separator-border bg-background-secondary-default px-4 py-2 text-caption-1-regular text-text-secondary">
                  <div className="flex items-center gap-2">
                    <RiTimeLine aria-hidden="true" className="size-4" />
                    <span>Showing cached discussions ({cacheAge})</span>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={forceRefresh}
                  >
                    Refresh now
                  </Button>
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