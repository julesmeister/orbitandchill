"use client";

import { RiUserLine } from "@remixicon/react";
import AdminDropdown from "@/components/reusable/AdminDropdown";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="mb-1 block text-body-medium text-text-primary">{label}</span>
      {children}
    </div>
  );
}

export default function UserEditModal({ user, formData, isLoading, onFormChange, onSave, onClose }: UserEditModalProps) {
  if (!user) return null;

  return (
    <Modal
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader title={"Edit User: " + user.username} description="Update the profile, role and account status." icon={RiUserLine} />
      <ModalBody>
        <div className="space-y-4">
          <Field label="Username">
            <Input aria-label="Username" value={formData.username} onChange={(v: string) => onFormChange({ username: v })} />
          </Field>
          {user.email && (
            <Field label="Email">
              <Input aria-label="Email" type="email" value={formData.email} onChange={(v: string) => onFormChange({ email: v })} />
            </Field>
          )}
          <Field label="Role">
            <AdminDropdown options={ROLE_OPTIONS} value={formData.role} onChange={(value) => onFormChange({ role: value })} placeholder="Select role" className="w-full" />
          </Field>
          <Field label="Account Status">
            <AdminDropdown options={STATUS_OPTIONS} value={formData.status} onChange={(value) => onFormChange({ status: value })} placeholder="Select status" className="w-full" />
          </Field>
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
