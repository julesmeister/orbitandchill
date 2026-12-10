"use client";

import React from "react";
import { Select, SelectItem } from "@/components/base/select/select";
import { Person } from "../../../types/people";

interface RelationshipSelectorProps {
  relationship: Person["relationship"];
  onRelationshipChange: (value: Person["relationship"]) => void;
  required?: boolean;
}

const relationshipOptions = [
  { value: "self", label: "Self" },
  { value: "friend", label: "Friend" },
  { value: "family", label: "Family" },
  { value: "partner", label: "Partner" },
  { value: "colleague", label: "Colleague" },
  { value: "other", label: "Other" },
] as const;

export const RelationshipSelector: React.FC<RelationshipSelectorProps> = ({
  relationship,
  onRelationshipChange,
  required = false,
}) => {
  return (
    <div className="border-separator-border p-4 md:border-r">
      <Select
        label="Relationship"
        placeholder="Select relationship"
        isRequired={required}
        className="w-full"
        selectedKey={relationship || null}
        onSelectionChange={(key) => {
          if (key !== null && key !== undefined) {
            onRelationshipChange(String(key) as Person["relationship"]);
          }
        }}
      >
        {relationshipOptions.map((option) => (
          <SelectItem key={option.value} id={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
};

export default RelationshipSelector;
