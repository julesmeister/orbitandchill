/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiUserSettingsLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Select, SelectItem } from "@/components/base/select/select";
import type { AdminUserData } from "../users/types";

interface EditFormData {
  username: string;
  email: string;
  role: string;
  status: string;
}

interface UserEditModalProps {
  user: AdminUserData | null;
  formData: EditFormData;
  isLoading: boolean;
  onFormChange: (data: Partial<EditFormData>) => void;
  onSave: () => void;
  onClose: () => void;
}

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
  { value: "moderator", label: "Moderator" },
];

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export default function UserEditModal({ user, formData, isLoading, onFormChange, onSave, onClose }: UserEditModalProps) {
  if (!user) return null;

  return (
    <Modal
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader
        title={`Edit User: ${user.username}`}
        description="Update the profile, role and account status."
        icon={RiUserSettingsLine}
      />
      <ModalBody>
        <div className="flex flex-col gap-4">
          <Input label="Username" value={formData.username} onChange={(v) => onFormChange({ username: v })} />
          {user.email && (
            <Input label="Email" type="email" value={formData.email} onChange={(v) => onFormChange({ email: v })} />
          )}
          <Select
            label="Role"
            placeholder="Select role"
            className="w-full"
            selectedKey={formData.role || null}
            onSelectionChange={(key) => key != null && onFormChange({ role: String(key) })}
          >
            {ROLE_OPTIONS.map((option) => (
              <SelectItem key={option.value} id={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
          <Select
            label="Account Status"
            placeholder="Select status"
            className="w-full"
            selectedKey={formData.status || null}
            onSelectionChange={(key) => key != null && onFormChange({ status: String(key) })}
          >
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} id={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" disabled={isLoading} onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" disabled={isLoading} onClick={onSave}>
          {isLoading ? "Saving..." : "Save Changes"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
