/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { RiDeleteBinLine, RiEditLine, RiMore2Line, RiStarLine } from "@remixicon/react";
import { Dropdown, DropdownItem, DropdownPopover, DropdownTrigger } from "@/components/base/dropdown/dropdown";
import type { Person } from "@/types/people";

interface PersonDropdownProps {
  person: Person;
  isDefault: boolean;
  isDeleting: boolean;
  onSetDefault: (personId: string) => void;
  onEdit: (person: Person) => void;
  onDelete: (person: Person) => void;
}

export default function PersonDropdown({ person, isDefault, isDeleting, onSetDefault, onEdit, onDelete }: PersonDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <DropdownTrigger aria-label={`Actions for ${person.name}`} className="flex size-8 shrink-0 items-center justify-center rounded-lg text-foreground-icon-secondary hover:bg-background-secondary-hover">
        <RiMore2Line aria-hidden="true" className="size-5" />
      </DropdownTrigger>
      <DropdownPopover aria-label={`Actions for ${person.name}`} placement="bottom end" variant="compact" className="people-actions-menu">
        {!isDefault && <DropdownItem onSelect={() => { setIsOpen(false); onSetDefault(person.id); }}><RiStarLine aria-hidden="true" className="size-4" />Set as default</DropdownItem>}
        <DropdownItem onSelect={() => { setIsOpen(false); onEdit(person); }}><RiEditLine aria-hidden="true" className="size-4" />Edit name</DropdownItem>
        {!isDeleting && <DropdownItem onSelect={() => { setIsOpen(false); onDelete(person); }}><RiDeleteBinLine aria-hidden="true" className="size-4" />Remove</DropdownItem>}
      </DropdownPopover>
    </Dropdown>
  );
}
