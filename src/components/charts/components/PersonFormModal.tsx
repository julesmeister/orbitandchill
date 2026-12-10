/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { memo } from "react";
import { RiAddLine, RiCloseLine, RiEdit2Line, RiUserLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { PersonFormModalProps } from "../types";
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
  const FormIcon = isEdit ? RiEdit2Line : RiAddLine;

  return (
    <div className="border-b border-separator-border bg-background-primary-default">
      <div className="flex items-center justify-between border-b border-separator-border bg-background-secondary-default p-6">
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
