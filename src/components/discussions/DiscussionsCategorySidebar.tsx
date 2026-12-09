"use client";

import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import CommunityStats from "@/components/discussions/CommunityStats";
import { getCategoryColor } from "@/utils/categories";

interface DiscussionsCategorySidebarProps {
  categories: string[];
  selectedCategory: string;
  categoryCounts: Record<string, number>;
  onCategoryChange: (category: string) => void;
}

export default function DiscussionsCategorySidebar({
  categories,
  selectedCategory,
  categoryCounts,
  onCategoryChange,
}: DiscussionsCategorySidebarProps) {
  return (
    <aside
      aria-label="Discussion categories"
      className="hidden self-start overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs lg:col-span-1 lg:block"
    >
      <div className="border-b border-separator-border px-4 py-3">
        <h3 className="text-body-semibold text-text-primary">Categories</h3>
      </div>
      <div className="flex flex-col gap-1 p-2">
        {categories.map((category) => {
          const active = selectedCategory === category;
          const count = categoryCounts[category] || 0;
          return (
            <Button
              key={category}
              variant={active ? "secondary" : "ghost"}
              size="medium"
              onClick={() => onCategoryChange(category)}
            >
              <span className="flex w-full min-w-0 items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: getCategoryColor(category) }}
                  />
                  <span className="truncate">{category}</span>
                </span>
                <Counter color={active ? "primary" : "neutral"}>{count}</Counter>
              </span>
            </Button>
          );
        })}
      </div>
      <CommunityStats />
    </aside>
  );
}
