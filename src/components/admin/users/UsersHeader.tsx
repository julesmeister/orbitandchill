import { Button } from "@/components/base/buttons/button";

interface AdminUserData {
  id: string;
  username: string;
  email?: string;
  authProvider: string;
  createdAt: string;
  updatedAt: string;
  hasNatalChart: boolean;
  chartCount: number;
  discussionCount: number;
  isActive: boolean;
  lastActivity: string;
  role?: string;
  isSuspended?: boolean;
}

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
  const allSelected = selectedUsers.length === displayUsers.length;

  return (
    <div
      className="border-b border-separator-border px-4 py-4 md:px-8 md:py-6"
      style={{ backgroundColor: "var(--color-brand-sky)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-title-3-semibold text-text-primary">User Analytics</h3>
          <p className="mt-1 text-body-2-regular text-text-secondary">
            Manage and monitor user activity across the platform
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="small" onClick={allSelected ? onClearSelection : onSelectAll}>
            {allSelected ? "Deselect All" : "Select All"}
          </Button>
          <Button variant="secondary" size="small">
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}
