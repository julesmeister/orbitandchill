/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiCheckboxMultipleLine, RiDownloadLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import type { AdminUserData } from "./types";

interface UsersHeaderProps {
  selectedUsers: string[];
  displayUsers: AdminUserData[];
  onSelectAll: () => void;
  onClearSelection: () => void;
}

export default function UsersHeader({
  selectedUsers,
  displayUsers,
  onSelectAll,
  onClearSelection,
}: UsersHeaderProps) {
  const allSelected = displayUsers.length > 0 && selectedUsers.length === displayUsers.length;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border px-4 py-4 md:px-6">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-title-3-semibold text-text-primary">User Analytics</h3>
        <p className="text-body-regular text-text-secondary">Manage and monitor user activity across the platform</p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="small"
          leadingIcon={RiCheckboxMultipleLine}
          onClick={allSelected ? onClearSelection : onSelectAll}
        >
          {allSelected ? "Deselect All" : "Select All"}
        </Button>
        <Button variant="secondary" size="small" leadingIcon={RiDownloadLine}>
          Export
        </Button>
      </div>
    </div>
  );
}
