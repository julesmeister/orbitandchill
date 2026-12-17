"use client";

import { RiDeleteBinLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import type { AdminUserData } from "../users/types";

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
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 rounded-xl border border-border-button-default bg-background-secondary-default p-3">
            <div className="flex items-center gap-2">
              <h4 className="text-body-medium text-text-primary">Soft Delete</h4>
              <Chip variant="caption" color="lime">
                Recommended
              </Chip>
            </div>
            <p className="text-caption-1-regular text-text-secondary">
              Marks account as deleted and removes sensitive data. Preserves content for recovery.
            </p>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border border-border-error-default bg-background-tertiary-error p-3">
            <div className="flex items-center gap-2">
              <h4 className="text-body-medium text-text-primary">Hard Delete</h4>
              <Chip variant="caption" color="rose">
                Permanent
              </Chip>
            </div>
            <p className="text-caption-1-regular text-text-secondary">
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
