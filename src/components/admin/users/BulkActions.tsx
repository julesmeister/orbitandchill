import { Button } from "@/components/base/buttons/button";

interface BulkActionsProps {
  selectedCount: number;
  isLoading: boolean;
  onDeactivate: () => void;
  onDelete: () => void;
  onClear: () => void;
}

export default function BulkActions({
  selectedCount,
  isLoading,
  onDeactivate,
  onDelete,
  onClear,
}: BulkActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      className="border-b border-separator-border px-4 py-3 md:px-8 md:py-4"
      style={{ backgroundColor: "var(--color-brand-yellow)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-body-medium text-text-primary">
          {selectedCount} user{selectedCount > 1 ? "s" : ""} selected
        </span>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="small" disabled={isLoading} onClick={onDeactivate}>
            Deactivate
          </Button>
          <Button variant="danger" size="small" disabled={isLoading} onClick={onDelete}>
            Delete
          </Button>
          <Button variant="ghost" size="small" onClick={onClear}>
            Clear
          </Button>
        </div>
      </div>
    </div>
  );
}
