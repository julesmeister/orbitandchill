/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { memo } from "react";
import { RiAddLine, RiCloseLine, RiEdit2Line, RiUserLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { PersonFormModalProps } from "../types";
import PeopleSelector from "../../people/PeopleSelector";
import CompactNatalChartForm from "../../forms/CompactNatalChartForm";

const PersonFormModal = memo(function PersonFormModal({
  isVisible,
  type,
  editingPerson,
  onPersonSaved,
  onCancel,
  onDropdownToggle,
  onPersonSelect,
  onSharedChartSelect
}: PersonFormModalProps) {
  if (!isVisible) return null;

  const isEdit = type === "edit";
  const headerColor = isEdit ? "var(--color-brand-lavender)" : "var(--color-brand-sky)";
  const formHeaderColor = isEdit ? "var(--color-brand-lavender)" : "var(--color-brand-yellow)";
  const HeaderIcon = isEdit ? RiEdit2Line : RiUserLine;
  const FormIcon = isEdit ? RiEdit2Line : RiAddLine;

  return (
    <div className="border-b border-separator-border bg-background-primary-default">
      {!isEdit && (
        <div className="overflow-visible border-b border-separator-border p-6" style={{ backgroundColor: headerColor }}>
          <div className="mb-4 flex items-center">
            <div className="mr-4 flex size-10 items-center justify-center rounded-xl bg-text-primary">
              <HeaderIcon aria-hidden="true" className="size-5 text-text-white" />
            </div>
            <div>
              <h4 className="text-title-3-semibold text-text-primary">Generate Chart For</h4>
              <p className="mt-1 text-body-2-regular text-text-secondary">Select or add a new person</p>
            </div>
          </div>
          {onPersonSelect && onSharedChartSelect && (
            <PeopleSelector
              onPersonSelect={onPersonSelect}
              onSharedChartSelect={onSharedChartSelect}
              onAddNew={() => {}}
              onDropdownToggle={onDropdownToggle}
              className="w-full"
            />
          )}
        </div>
      )}

      <div className="flex items-center justify-between border-b border-separator-border p-6" style={{ backgroundColor: formHeaderColor }}>
        <div className="flex items-center">
          <div className="mr-4 flex size-10 items-center justify-center rounded-xl bg-text-primary">
            <FormIcon aria-hidden="true" className="size-5 text-text-white" />
          </div>
          <div>
            <h4 className="text-title-3-semibold text-text-primary">{isEdit ? "Edit Person Data" : "Add New Person"}</h4>
            <p className="mt-1 text-body-2-regular text-text-secondary">
              {isEdit ? "Update details" : "Enter birth details and information"}
            </p>
          </div>
        </div>
        <Button variant="secondary" size="small" iconOnly leadingIcon={RiCloseLine} aria-label="Close" onClick={onCancel} />
      </div>

      <CompactNatalChartForm editingPerson={editingPerson} onPersonSaved={onPersonSaved} onCancel={onCancel} />
    </div>
  );
});

PersonFormModal.displayName = "PersonFormModal";

export default PersonFormModal;
