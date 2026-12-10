/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiBookOpenLine, RiSparklingLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { useBlogData } from "@/hooks/useBlogData";
import { getSectionTitle, shouldShowCarousel } from "@/utils/blogUtils";
import BlogArticles from "./BlogArticles";
import BlogSidebar, { BlogSearch } from "./BlogSidebar";
import FeaturedArticles from "./FeaturedArticles";

export default function BlogPageClient() {
  const { featuredPosts, posts, categories, popularPosts, recentPosts, paginationInfo, filters, isLoading, error, setFilters, setCurrentPage } = useBlogData();

  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] min-h-screen w-screen bg-background-full">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:gap-10 lg:py-12">
        <header className="relative overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-xs sm:p-8 lg:p-10">
          <div className="relative z-10 max-w-2xl">
            <Chip color="purple" variant="caption"><RiSparklingLine aria-hidden="true" className="me-1 size-4" />THE ORBIT JOURNAL</Chip>
            <h1 className="mt-4 text-title-1-semibold text-text-primary sm:text-display-4-semibold">A little more clarity, written in the stars.</h1>
            <p className="mt-3 text-body-regular text-text-secondary">Explore astrology, discover new perspectives, and find guidance for your cosmic journey.</p>
            {!isLoading && !error && <div className="mt-5 flex flex-wrap items-center gap-3 text-body-2-medium text-text-secondary"><span className="inline-flex items-center gap-1.5"><RiBookOpenLine aria-hidden="true" className="size-4 text-foreground-icon-secondary" />{categories.find((category) => category.id === "all")?.postCount ?? 0} articles</span><span aria-hidden="true">·</span><span>{Math.max(0, categories.length - 1)} topics</span></div>}
          </div>
          <RiSparklingLine aria-hidden="true" className="absolute -end-4 -top-4 hidden size-48 rotate-12 text-background-tertiary-default sm:block" />
        </header>

        <BlogSearch filters={filters} onFiltersChange={setFilters} className="lg:hidden" />
        {shouldShowCarousel(featuredPosts, filters) && <FeaturedArticles posts={featuredPosts} />}

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <main className="min-w-0 lg:col-span-9">
            <BlogArticles title={getSectionTitle(filters, categories)} posts={posts} filters={filters} paginationInfo={paginationInfo} isLoading={isLoading} error={error} onFiltersChange={setFilters} onPageChange={setCurrentPage} />
          </main>
          <aside aria-label="Blog filters and recommendations" className="lg:col-span-3">
            <BlogSidebar filters={filters} onFiltersChange={setFilters} categories={categories} popularPosts={popularPosts} recentPosts={recentPosts} />
          </aside>
        </div>
      </div>
    </div>
  );
}
