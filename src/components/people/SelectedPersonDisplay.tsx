/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiUserLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import type { Person } from "@/types/people";
import { getRelationshipDisplay } from "@/utils/formatters/relationshipFormatters";

interface SelectedPersonDisplayProps {
  selectedPerson: Person | null;
  onToggleDropdown: () => void;
  isOpen: boolean;
}

export default function SelectedPersonDisplay({ selectedPerson }: SelectedPersonDisplayProps) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default text-foreground-icon-secondary">
        <RiUserLine aria-hidden="true" className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col items-start gap-1 text-start">
        <span className="max-w-full truncate text-body-medium text-text-primary">{selectedPerson?.name || "Select a person"}</span>
        <span className="flex flex-wrap items-center gap-2 text-caption-1-regular text-text-secondary">
          {selectedPerson ? getRelationshipDisplay(selectedPerson.relationship) : "Choose who to generate a chart for"}
          {selectedPerson?.isDefault && <Chip color="soft" variant="caption">Default</Chip>}
        </span>
      </span>
    </span>
  );
}
