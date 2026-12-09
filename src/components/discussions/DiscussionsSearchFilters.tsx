/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { useState } from "react";
import { RiAddLine, RiInboxArchiveLine, RiRefreshLine } from "@remixicon/react";
import { SearchField } from "@/components/base/search-field/search-field";
import SynapsasDropdown from "@/components/reusable/SynapsasDropdown";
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

const secondaryButton =
  "inline-flex h-10 items-center gap-2 rounded-xl border border-border-button-default bg-background-primary-default px-4 text-body-medium whitespace-nowrap text-text-primary shadow-xs transition-colors hover:bg-background-secondary-hover";
const primaryButton =
  "inline-flex h-10 items-center gap-2 rounded-xl bg-accent-600 px-4 text-body-medium whitespace-nowrap text-text-white transition-colors hover:bg-accent-700";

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
            <SynapsasDropdown
              options={sortOptions}
              value={sortBy}
              onChange={onSortChange}
              className="w-full sm:w-64"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/discussions/new" className={primaryButton}>
                <RiAddLine aria-hidden="true" className="size-4" />
                Start Discussion
              </Link>
              <button type="button" onClick={() => setShowDraftsToast(true)} className={secondaryButton}>
                <RiInboxArchiveLine aria-hidden="true" className="size-4" />
                My Drafts
              </button>
              <Link href="/guides" className={secondaryButton}>
                Browse Guides
              </Link>
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                title="Refresh discussions"
                aria-label="Refresh discussions"
                className="inline-flex size-10 items-center justify-center rounded-xl border border-border-button-default bg-background-primary-default text-text-primary shadow-xs transition-colors hover:bg-background-secondary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RiRefreshLine aria-hidden="true" className={cx("size-4", loading && "animate-spin")} />
              </button>
            </div>
          </div>
        </div>
      </section>
      <DraftsToast isVisible={showDraftsToast} onHide={() => setShowDraftsToast(false)} />
    </div>
  );
}
