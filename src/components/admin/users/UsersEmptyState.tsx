import { RiUserLine } from "@remixicon/react";

export default function UsersEmptyState() {
  return (
    <div className="px-8 py-12 text-center">
      <RiUserLine aria-hidden="true" className="mx-auto size-10 text-foreground-icon-tertiary" />
      <h3 className="mt-2 text-body-medium text-text-primary">No users found</h3>
      <p className="mt-1 text-body-2-regular text-text-tertiary">No users match your current filters.</p>
    </div>
  );
}
