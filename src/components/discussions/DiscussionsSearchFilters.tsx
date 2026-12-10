/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button, ButtonLink } from "@/components/base/buttons/button";
import Link from "next/link";
import { useState } from "react";
import { RiAddLine, RiInboxArchiveLine, RiRefreshLine } from "@remixicon/react";
import { SearchField } from "@/components/base/search-field/search-field";
import AdminDropdown from "@/components/reusable/AdminDropdown";
import DraftsToast from "@/components/reusable/DraftsToast";
import { cx } from "@/utils/cx";

interface DiscussionsSearchFiltersProps {
  searchQuery: string;
  sortBy: string;
  loading: boolean;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: string) => void;
  onRefresh: () => void;
}

const sortOptions = [
  { value: "recent", label: "Most Recent" },
  { value: "popular", label: "Most Popular" },
  { value: "replies", label: "Most Replies" },
  { value: "views", label: "Most Views" },
];

export default function DiscussionsSearchFilters({
  searchQuery,
  sortBy,
  loading,
  onSearchChange,
  onSortChange,
  onRefresh,
}: DiscussionsSearchFiltersProps) {
  const [showDraftsToast, setShowDraftsToast] = useState(false);

  return (
    <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
      <section className="px-6 py-8 md:px-12 lg:px-20">
        <div className="mb-6">
          <p className="text-caption-1-semibold text-text-tertiary">THE COMMUNITY</p>
          <h1 className="mt-2 text-display-4-semibold text-text-primary">Explore discussions</h1>
          <p className="mt-2 text-body-regular text-text-secondary">Share perspectives, ask questions, and learn together.</p>
        </div>
        <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-end">
          <div className="w-full flex-1">
            <SearchField
              aria-label="Search discussions"
              placeholder="Search discussions..."
              shape="rounded"
              value={searchQuery}
              onChange={onSearchChange}
            />
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end lg:w-auto">
            <AdminDropdown
              options={sortOptions}
              value={sortBy}
              onChange={onSortChange}
              placeholder="Sort discussions"
              className="w-full sm:w-64"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/discussions/new" legacyBehavior passHref><ButtonLink leadingIcon={RiAddLine}>Start Discussion</ButtonLink></Link>
              <Button variant="secondary" leadingIcon={RiInboxArchiveLine} onClick={() => setShowDraftsToast(true)}>My Drafts</Button>
              <Link href="/guides" legacyBehavior passHref><ButtonLink variant="secondary">Browse Guides</ButtonLink></Link>
              <Button
                variant="secondary"
                iconOnly
                leadingIcon={RiRefreshLine}
                className="inline-flex"
                type="button"
                onClick={onRefresh}
                disabled={loading}
                title="Refresh discussions"
                aria-label="Refresh discussions"
              />
            </div>
          </div>
        </div>
      </section>
      <DraftsToast isVisible={showDraftsToast} onHide={() => setShowDraftsToast(false)} />
    </div>
  );
}
