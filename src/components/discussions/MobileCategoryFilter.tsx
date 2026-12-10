/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";

interface MobileCategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  discussions?: any[];
  categoryCounts?: Record<string, number>;
}

export default function MobileCategoryFilter({
  categories,
  selectedCategory,
  onCategoryChange,
  discussions,
  categoryCounts,
}: MobileCategoryFilterProps) {
  return (
    <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] lg:hidden">
      <div className="border-y border-separator-border bg-background-primary-default px-4 py-3">
        <div className="flex gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: "none" }}>
          {categories.map((category) => {
            const count = categoryCounts
              ? categoryCounts[category] || 0
              : category === "All Categories"
                ? discussions?.length || 0
                : discussions?.filter((d: any) => d.category === category).length || 0;
            const selected = selectedCategory === category;
            return (
              <div key={category} className="shrink-0">
                <Button variant={selected ? "primary" : "secondary"} size="small" aria-pressed={selected} onClick={() => onCategoryChange(category)}>
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    {category}
                    <Counter color={selected ? "primary" : "neutral"}>{count}</Counter>
                  </span>
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
