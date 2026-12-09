/* eslint-disable @typescript-eslint/no-unused-vars */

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
  onClear
}: BulkActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="px-8 py-4 bg-yellow-50 border-b border-separator-border">
      <div className="flex items-center justify-between">
        <span className=" text-sm text-text-primary">
          {selectedCount} user{selectedCount > 1 ? 's' : ''} selected
        </span>
        <div className="flex items-center space-x-2">
          <button
            onClick={onDeactivate}
            disabled={isLoading}
            className="px-3 py-1 text-sm bg-background-primary-default border border-separator-border hover:bg-background-secondary-hover disabled:opacity-50 rounded-xl"
          >
            Deactivate
          </button>
          <button
            onClick={onDelete}
            disabled={isLoading}
            className="px-3 py-1 text-sm bg-red-600 text-text-white border border-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl"
          >
            Delete
          </button>
          <button
            onClick={onClear}
            className="px-3 py-1 text-sm bg-background-secondary-default border border-separator-border hover:bg-background-tertiary-hover rounded-xl"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}