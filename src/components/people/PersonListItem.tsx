/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiCheckLine, RiCloseLine, RiUserLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Input } from "@/components/base/input/input";
import type { Person } from "@/types/people";
import { getRelationshipDisplay } from "@/utils/formatters/relationshipFormatters";
import { cx } from "@/utils/cx";
import PersonDropdown from "../ui/PersonDropdown";

interface PersonListItemProps {
  person: Person;
  isSelected: boolean;
  editingPersonId: string | null;
  editingName: string;
  isDeleting: boolean;
  canManage: boolean;
  onPersonSelect: (person: Person) => void;
  onStartEdit: (person: Person) => void;
  onSaveEdit: (personId: string) => void;
  onCancelEdit: () => void;
  onSetDefault: (personId: string) => void;
  onDelete: (person: Person) => void;
  onEditNameChange: (name: string) => void;
}

export default function PersonListItem({
  person, isSelected, editingPersonId, editingName, isDeleting, canManage,
  onPersonSelect, onStartEdit, onSaveEdit, onCancelEdit, onSetDefault, onDelete, onEditNameChange,
}: PersonListItemProps) {
  const isEditing = editingPersonId === person.id;

  return (
    <div className={cx("flex items-center gap-2 border-b border-separator-border p-2 last:border-b-0", isSelected && "bg-background-secondary-default")}>
      {isEditing ? (
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Input aria-label={`Name for ${person.name}`} value={editingName} onChange={onEditNameChange} autoFocus onKeyDown={(event) => {
            if (event.key === "Enter") onSaveEdit(person.id);
            if (event.key === "Escape") onCancelEdit();
          }} />
          <Button variant="secondary" size="small" iconOnly leadingIcon={RiCheckLine} aria-label="Save name" onClick={() => onSaveEdit(person.id)} />
          <Button variant="secondary" size="small" iconOnly leadingIcon={RiCloseLine} aria-label="Cancel editing" onClick={onCancelEdit} />
        </div>
      ) : (
        <Button
          variant="ghost"
          aria-pressed={isSelected}
          className="h-auto min-w-0 flex-1 justify-start whitespace-normal bg-transparent p-2 text-start hover:bg-background-secondary-hover active:bg-background-tertiary-default [&>span]:min-w-0 [&>span]:w-full"
          onClick={() => onPersonSelect(person)}
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default text-foreground-icon-secondary">
              <RiUserLine aria-hidden="true" className="size-5" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <span className="max-w-full truncate text-body-medium text-text-primary">{person.name}</span>
              <span className="flex flex-wrap items-center gap-2 text-caption-1-regular text-text-secondary">
                {getRelationshipDisplay(person.relationship)}
                {person.isDefault && <Chip color="soft" variant="caption">Default</Chip>}
                {!canManage && <Chip color="soft" variant="caption">Not owned</Chip>}
              </span>
              <span className="max-w-full truncate text-caption-1-regular text-text-tertiary" dir="auto">
                {person.birthData ? `${person.birthData.dateOfBirth} · ${person.birthData.timeOfBirth} · ${person.birthData.locationOfBirth}` : "Birth details unavailable"}
              </span>
            </span>
            {isSelected && <RiCheckLine aria-hidden="true" className="size-4 shrink-0 text-foreground-icon-primary" />}
          </span>
        </Button>
      )}
      {!isEditing && canManage && (
        <PersonDropdown person={person} isDefault={Boolean(person.isDefault)} isDeleting={isDeleting} onSetDefault={onSetDefault} onEdit={onStartEdit} onDelete={onDelete} />
      )}
    </div>
  );
}
