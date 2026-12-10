/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { RiCalendarLine, RiLineChartLine, RiPriceTag3Line, RiSearchLine } from "@remixicon/react";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { POPULAR_TAGS } from "@/constants/blog";
import type { BlogCategory, BlogFilters } from "@/types/blog";
import { createCategoryUrl, extractCategoryIdFromSlug } from "@/utils/categorySlugUtils";
import { cx } from "@/utils/cx";

interface BlogSidebarProps {
  filters: BlogFilters;
  onFiltersChange: (filters: BlogFilters) => void;
  categories: BlogCategory[];
  popularPosts?: Array<{ id: string; title: string; slug: string; viewCount: number }>;
  recentPosts?: Array<{ id: string; title: string; slug: string; publishedAt: Date }>;
}

const panel = "rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs";

export function BlogSearch({ filters, onFiltersChange, className }: Pick<BlogSidebarProps, "filters" | "onFiltersChange"> & { className?: string }) {
  return (
    <section className={cx(panel, className)} aria-label="Search articles">
      <Input label="Search articles" placeholder="Search the journal..." leadingIcon={RiSearchLine} value={filters.searchQuery || ""} onChange={(value) => onFiltersChange({ ...filters, searchQuery: value })} />
    </section>
  );
}

export default function BlogSidebar({ filters, onFiltersChange, categories, popularPosts = [], recentPosts = [] }: BlogSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const categorySlug = pathname.startsWith("/blog/category/") ? pathname.replace("/blog/category/", "") : "";
  const currentCategory = categorySlug ? extractCategoryIdFromSlug(categorySlug) || categorySlug : "all";

  const toggleTag = (tag: string) => {
    const selected = filters.tags || [];
    onFiltersChange({ ...filters, tags: selected.includes(tag) ? selected.filter((item) => item !== tag) : [...selected, tag] });
  };

  return (
    <div className="flex flex-col gap-4">
      <BlogSearch filters={filters} onFiltersChange={onFiltersChange} className="hidden lg:block" />

      <section className={panel} aria-labelledby="blog-categories-heading">
        <h2 id="blog-categories-heading" className="text-headline-semibold text-text-primary">Explore by topic</h2>
        <p className="mt-1 text-body-2-regular text-text-secondary">Find the astrology that interests you.</p>
        <ul className="mt-4 flex flex-col gap-1">
          {categories.map((category) => (
            <li key={category.id}>
              <Button
                variant={currentCategory === category.id ? "secondary" : "ghost"}
                className={cx(
                  "h-auto min-h-11 w-full justify-start py-2 [&>span]:w-full",
                  currentCategory !== category.id && "bg-transparent text-text-primary hover:bg-background-secondary-hover active:bg-background-tertiary-default",
                )}
                aria-current={currentCategory === category.id ? "page" : undefined}
                onClick={() => router.push(category.id === "all" ? "/blog" : createCategoryUrl(category.id, category.name))}
              >
                <span className="flex w-full min-w-0 items-center justify-between gap-3"><span className="whitespace-normal text-start">{category.name}</span><Counter color={currentCategory === category.id ? "primary" : "neutral"}>{category.postCount}</Counter></span>
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section className={panel} aria-labelledby="blog-tags-heading">
        <h2 id="blog-tags-heading" className="flex items-center gap-2 text-headline-semibold text-text-primary"><RiPriceTag3Line aria-hidden="true" className="size-5 text-foreground-icon-secondary" />Popular tags</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {POPULAR_TAGS.map((tag) => (
            <Button key={tag} size="small" variant={filters.tags?.includes(tag) ? "primary" : "secondary"} aria-pressed={Boolean(filters.tags?.includes(tag))} onClick={() => toggleTag(tag)}>{tag}</Button>
          ))}
        </div>
      </section>

      {popularPosts.length > 0 && (
        <section className={panel} aria-labelledby="popular-articles-heading">
          <h2 id="popular-articles-heading" className="flex items-center gap-2 text-headline-semibold text-text-primary"><RiLineChartLine aria-hidden="true" className="size-5 text-foreground-icon-secondary" />Popular articles</h2>
          <ol className="mt-4 flex flex-col divide-y divide-separator-border">
            {popularPosts.map((post, index) => (
              <li key={post.id} className="py-3 first:pt-0 last:pb-0">
                <Link href={`/discussions/${post.slug}`} className="group flex gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                  <span className="text-caption-1-semibold text-text-tertiary">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex flex-col gap-1"><span className="text-body-2-medium text-text-primary group-hover:text-accent-600">{post.title}</span><span className="text-caption-1-regular text-text-tertiary">{post.viewCount.toLocaleString()} views</span></span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
      {recentPosts.length > 0 && (
        <section className={panel} aria-labelledby="recent-articles-heading">
          <h2 id="recent-articles-heading" className="flex items-center gap-2 text-headline-semibold text-text-primary"><RiCalendarLine aria-hidden="true" className="size-5 text-foreground-icon-secondary" />Recently published</h2>
          <ul className="mt-4 flex flex-col divide-y divide-separator-border">
            {recentPosts.map((post) => (
              <li key={post.id} className="py-3 first:pt-0 last:pb-0">
                <Link href={`/discussions/${post.slug}`} className="group flex flex-col gap-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                  <span className="text-body-2-medium text-text-primary group-hover:text-accent-600">{post.title}</span>
                  <span className="text-caption-1-regular text-text-tertiary">{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
