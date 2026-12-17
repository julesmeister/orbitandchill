/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Select, SelectItem } from "@/components/base/select/select";
import { Textarea } from "@/components/base/textarea/textarea";
import type { Person } from "@/types/people";

interface PersonModeFieldsProps {
  relationship: Person["relationship"];
  setRelationship: (relationship: Person["relationship"]) => void;
  notes: string;
  setNotes: (notes: string) => void;
  isDefault: boolean;
  setIsDefault: (isDefault: boolean) => void;
}

const relationships = [
  { value: "self", label: "Self" },
  { value: "friend", label: "Friend" },
  { value: "family", label: "Family" },
  { value: "partner", label: "Partner" },
  { value: "colleague", label: "Colleague" },
  { value: "other", label: "Other" },
] as const;

export default function PersonModeFields({ relationship, setRelationship, notes, setNotes, isDefault, setIsDefault }: PersonModeFieldsProps) {
  return (
    <>
      <Select label="Relationship" isRequired selectedKey={relationship} onSelectionChange={(key) => {
        const selected = relationships.find((option) => option.value === key);
        if (selected) setRelationship(selected.value);
      }}>
        {relationships.map((option) => <SelectItem key={option.value} id={option.value}>{option.label}</SelectItem>)}
      </Select>
      <Textarea label="Notes (optional)" value={notes} onChange={setNotes} placeholder="Add any notes about this person..." rows={3} />
      <Checkbox isSelected={isDefault} onChange={setIsDefault}>Set as default person for chart generation</Checkbox>
    </>
  );
}
