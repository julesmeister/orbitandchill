/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { use, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RiArrowLeftLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import { useBlogData } from "@/hooks/useBlogData";
import { useCategories } from "@/hooks/useCategories";
import { extractCategoryIdFromSlug } from "@/utils/categorySlugUtils";
import { cx } from "@/utils/cx";
import BlogArticles from "./BlogArticles";
import BlogBreadcrumbs from "./BlogBreadcrumbs";
import BlogSidebar, { BlogSearch } from "./BlogSidebar";
import FeaturedArticles from "./FeaturedArticles";

const BackIcon = ({ className }: { className?: string }) => <RiArrowLeftLine aria-hidden="true" className={cx(className, "rtl:rotate-180")} />;

export default function BlogCategoryClient({ params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId: urlSlug } = use(params);
  const router = useRouter();
  const categoryId = extractCategoryIdFromSlug(urlSlug) || urlSlug;
  const targetCategory = categoryId !== "all" ? categoryId : undefined;
  const { categories: dbCategories, isLoading: categoriesLoading } = useCategories();
  const { featuredPosts, posts, categories, popularPosts, recentPosts, paginationInfo, filters, isLoading, error, setFilters, setCurrentPage } = useBlogData();
  const currentCategory = dbCategories.find((category) => category.id === categoryId);
  const lastSetCategory = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (lastSetCategory.current !== targetCategory) {
      lastSetCategory.current = targetCategory;
      setFilters({ sortBy: "newest", category: targetCategory });
    }
  }, [targetCategory, setFilters]);

  useEffect(() => {
    if (!categoriesLoading && !currentCategory && categoryId !== "all") router.replace("/blog");
  }, [categoriesLoading, currentCategory, categoryId, router]);

  const categoryFeatured = featuredPosts.filter((post) => currentCategory && post.category.toLowerCase() === currentCategory.name.toLowerCase());
  const categoryReady = filters.category === targetCategory;

  if (categoriesLoading) {
    return <div role="status" aria-label="Loading category" className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-12"><Skeleton className="h-8 w-40" /><Skeleton className="h-48 w-full" /><SkeletonText lines={3} /></div>;
  }

  if (!currentCategory && categoryId !== "all") {
    return <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center"><h1 className="text-title-2-semibold text-text-primary">Category not found</h1><p className="text-body-regular text-text-secondary">The category you&apos;re looking for doesn&apos;t exist.</p><Link href="/blog" legacyBehavior passHref><ButtonLink variant="secondary" leadingIcon={BackIcon}>Back to blog</ButtonLink></Link></div>;
  }

  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] min-h-screen w-screen bg-background-full">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:gap-10 lg:py-12">
        <header className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-xs sm:p-8 lg:p-10">
          <BlogBreadcrumbs items={[]} currentPage={currentCategory?.name || "All articles"} />
          <p className="text-caption-1-semibold text-text-tertiary">EXPLORE THE JOURNAL</p>
          <h1 className="mt-2 text-title-1-semibold text-text-primary sm:text-display-4-semibold">{currentCategory?.name || "All articles"}</h1>
          {currentCategory?.description && <p className="mt-3 max-w-2xl text-body-regular text-text-secondary">{currentCategory.description}</p>}
          {!isLoading && categoryReady && <p className="mt-4 text-body-2-medium text-text-tertiary">{paginationInfo.totalPosts} article{paginationInfo.totalPosts === 1 ? "" : "s"}</p>}
        </header>

        <BlogSearch filters={filters} onFiltersChange={setFilters} className="lg:hidden" />
        {categoryReady && !filters.searchQuery && categoryFeatured.length > 0 && <FeaturedArticles posts={categoryFeatured} title={`Featured in ${currentCategory?.name}`} />}

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <main className="min-w-0 lg:col-span-9">
            <BlogArticles title={filters.searchQuery ? `Search results for "${filters.searchQuery}"` : "Latest articles"} posts={posts} filters={filters} paginationInfo={paginationInfo} isLoading={isLoading || !categoryReady} error={error} onFiltersChange={setFilters} onPageChange={setCurrentPage} categoryName={currentCategory?.name} />
          </main>
          <aside aria-label="Blog filters and recommendations" className="lg:col-span-3">
            <BlogSidebar filters={filters} onFiltersChange={setFilters} categories={categories} popularPosts={popularPosts} recentPosts={recentPosts} />
          </aside>
        </div>
      </div>
    </div>
  );
}
