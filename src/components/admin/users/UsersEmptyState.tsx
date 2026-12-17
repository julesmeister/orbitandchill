/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiUserSearchLine } from "@remixicon/react";

export default function UsersEmptyState() {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-12 text-center">
      <RiUserSearchLine aria-hidden className="mb-2 size-8 text-foreground-icon-tertiary" />
      <h3 className="text-body-medium text-text-primary">No users found</h3>
      <p className="text-body-regular text-text-tertiary">No users match your current filters.</p>
    </div>
  );
}
