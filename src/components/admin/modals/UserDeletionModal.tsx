"use client";

import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";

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
  onDelete: (userId: string, deletionType: "soft" | "hard") => void;
  onClose: () => void;
}

export default function UserDeletionModal({ user, isLoading, onDelete, onClose }: UserDeletionModalProps) {
  if (!user) return null;

  return (
    <Modal
      isOpen
      isDismissable={!isLoading}
      onOpenChange={(open) => {
        if (!open && !isLoading) onClose();
      }}
    >
      <ModalHeader
        title="Delete User Account"
        icon={RiDeleteBinLine}
        tone="danger"
        description={
          <>
            Are you sure you want to delete the account for <strong>{user.username}</strong>? This action cannot be undone.
          </>
        }
      />
      <ModalBody>
        <p className="mb-3 text-body-regular text-text-secondary">Choose a deletion type:</p>
        <div className="space-y-3">
          <div className="rounded-xl border border-border-button-default bg-[var(--color-brand-yellow)] p-3">
            <h4 className="text-body-medium text-text-primary">Soft Delete (Recommended)</h4>
            <p className="mt-1 text-caption-1-regular text-text-secondary">
              Marks account as deleted and removes sensitive data. Preserves content for recovery.
            </p>
          </div>
          <div className="rounded-xl border border-border-error-default bg-background-tertiary-error p-3">
            <h4 className="text-body-medium text-text-primary">Hard Delete (Permanent)</h4>
            <p className="mt-1 text-caption-1-regular text-text-secondary">
              Permanently removes all user data. Anonymizes forum posts. Cannot be undone.
            </p>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" disabled={isLoading} onClick={onClose}>
          Cancel
        </Button>
        <Button variant="secondary" disabled={isLoading} onClick={() => onDelete(user.id, "soft")}>
          {isLoading ? "Processing..." : "Soft Delete"}
        </Button>
        <Button variant="danger" disabled={isLoading} onClick={() => onDelete(user.id, "hard")}>
          {isLoading ? "Processing..." : "Hard Delete"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
