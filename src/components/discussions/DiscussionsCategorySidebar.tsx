"use client";

import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import CommunityStats from "@/components/discussions/CommunityStats";
import { RiApps2Line, RiChat3Line } from "@remixicon/react";
import { cx } from "@/utils/cx";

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
      className="hidden self-start overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs lg:col-span-1 lg:block"
    >
      <div className="border-b border-separator-border px-5 py-5">
        <h2 className="text-title-3-semibold text-text-primary">Explore topics</h2>
        <p className="mt-1 text-body-2-regular text-text-secondary">Find conversations that interest you.</p>
      </div>
      <div className="flex flex-col gap-1 p-3">
        {categories.map((category) => {
          const active = selectedCategory === category;
          const count = categoryCounts[category] || 0;
          return (
            <Button
              key={category}
              variant={active ? "secondary" : "ghost"}
              size="medium"
              aria-pressed={active}
              className={cx(
                "h-auto min-h-11 w-full justify-start py-2 [&>span]:w-full",
                !active && "bg-transparent text-text-primary hover:bg-background-secondary-hover active:bg-background-tertiary-default",
              )}
              onClick={() => onCategoryChange(category)}
            >
              <span className="flex w-full min-w-0 items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  {category === "All Categories" ? <RiApps2Line aria-hidden="true" className="size-4 shrink-0" /> : <RiChat3Line aria-hidden="true" className="size-4 shrink-0" />}
                  <span className="whitespace-normal text-start">{category}</span>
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
