/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiCloseLine, RiDeleteBinLine, RiUserUnfollowLine } from "@remixicon/react";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";

interface BulkActionsProps {
  selectedCount: number;
  isLoading: boolean;
  onDeactivate: () => void;
  onDelete: () => void;
  onClear: () => void;
}

export default function BulkActions({ selectedCount, isLoading, onDeactivate, onDelete, onClear }: BulkActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border bg-accent-50 px-4 py-3 md:px-6"
    >
      <span className="flex items-center gap-2 text-body-medium text-text-primary">
        <Counter color="primary">{selectedCount}</Counter>
        user{selectedCount > 1 ? "s" : ""} selected
      </span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="small" leadingIcon={RiUserUnfollowLine} disabled={isLoading} onClick={onDeactivate}>
          Deactivate
        </Button>
        <Button variant="danger" size="small" leadingIcon={RiDeleteBinLine} disabled={isLoading} onClick={onDelete}>
          Delete
        </Button>
        <Button variant="ghost" size="small" leadingIcon={RiCloseLine} onClick={onClear}>
          Clear
        </Button>
      </div>
    </div>
  );
}
