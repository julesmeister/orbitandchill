import Link from "next/link";
import { RiChat3Line } from "@remixicon/react";

interface DiscussionsEmptyStateProps {
  searchQuery: string;
  selectedCategory: string;
}

export default function DiscussionsEmptyState({ searchQuery, selectedCategory }: DiscussionsEmptyStateProps) {
  const filtered = Boolean(searchQuery) || selectedCategory !== "All Categories";
  return (
    <div className="p-8 text-center">
      <div className="mx-auto max-w-md">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-background-secondary-default">
          <RiChat3Line aria-hidden="true" className="size-8 text-foreground-icon-tertiary" />
        </div>
        <h3 className="mb-2 text-title-3-semibold text-text-primary">No discussions found</h3>
        <p className="mb-4 text-body-regular text-text-secondary">
          {filtered
            ? "Try adjusting your search or category filter."
            : "Nothing here yet. Be the first to start a conversation."}
        </p>
        <Link
          href="/discussions/new"
          className="inline-flex h-11 items-center rounded-xl bg-accent-600 px-6 text-body-semibold text-text-white transition-colors hover:bg-accent-700"
        >
          Start the First Discussion
        </Link>
      </div>
    </div>
  );
}
