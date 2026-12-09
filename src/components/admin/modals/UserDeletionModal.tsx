/* eslint-disable @typescript-eslint/no-unused-vars */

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

interface UserDeletionModalProps {
  user: AdminUserData | null;
  isLoading: boolean;
  onDelete: (userId: string, deletionType: 'soft' | 'hard') => void;
  onClose: () => void;
}

export default function UserDeletionModal({
  user,
  isLoading,
  onDelete,
  onClose
}: UserDeletionModalProps) {
  if (!user) return null;

  return (
    <div className="fixed inset-0 bg-text-primary/50 flex items-center justify-center z-50">
      <div className="mx-4 w-full max-w-md rounded-2xl border border-border-button-default bg-background-primary-default p-6 shadow-dropdown">
        <h3 className="text-body-semibold text-text-primary mb-4">
          Delete User Account
        </h3>
        <div className="mb-6">
          <p className="text-body-regular text-text-primary mb-2">
            Are you sure you want to delete the account for <strong>{user.username}</strong>?
          </p>
          <p className="text-caption-1-regular text-text-secondary mb-4">
            This action cannot be undone. Choose deletion type:
          </p>
          <div className="space-y-3">
            <div className="p-3 bg-[var(--color-brand-yellow)] border border-border-button-default rounded-xl">
              <h4 className=" text-sm font-medium text-text-primary">Soft Delete (Recommended)</h4>
              <p className=" text-xs text-text-secondary mt-1">
                Marks account as deleted and removes sensitive data. Preserves content for recovery.
              </p>
            </div>
            <div className="p-3 bg-background-tertiary-error border border-border-error-default rounded-xl">
              <h4 className=" text-sm font-medium text-text-primary">Hard Delete (Permanent)</h4>
              <p className=" text-xs text-text-secondary mt-1">
                Permanently removes all user data. Anonymizes forum posts. Cannot be undone.
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onDelete(user.id, 'soft')}
            disabled={isLoading}
            className="flex-1 px-4 py-2 text-sm font-medium text-text-primary bg-[var(--color-brand-yellow)] border border-separator-border hover:bg-[var(--color-brand-yellow-strong)] disabled:opacity-50 transition-colors rounded-xl"
          >
            {isLoading ? 'Processing...' : 'Soft Delete'}
          </button>
          <button
            onClick={() => onDelete(user.id, 'hard')}
            disabled={isLoading}
            className="flex-1 px-4 py-2 text-sm font-medium text-text-white bg-red-600 border border-red-600 hover:bg-red-700 disabled:opacity-50 transition-colors rounded-xl"
          >
            {isLoading ? 'Processing...' : 'Hard Delete'}
          </button>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-text-primary bg-background-primary-default border border-separator-border hover:bg-background-secondary-hover disabled:opacity-50 transition-colors rounded-xl"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}