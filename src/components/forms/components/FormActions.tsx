"use client";

import React from "react";
import { RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

interface FormActionsProps {
  isFormValid: boolean;
  isSaving: boolean;
  isEditing: boolean;
  onCancel?: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const SpinIcon = ({ className }: { className?: string }) => (
  <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />
);

export const FormActions: React.FC<FormActionsProps> = ({ isFormValid, isSaving, isEditing, onCancel, onSubmit }) => {
  return (
    <div className="grid grid-cols-2 gap-3 p-4">
      <Button type="button" variant="secondary" className="w-full" onClick={onCancel}>
        Cancel
      </Button>
      <Button
        type="submit"
        variant="primary"
        className="w-full"
        disabled={!isFormValid || isSaving}
        leadingIcon={isSaving ? SpinIcon : undefined}
        onClick={onSubmit}
      >
        {isSaving ? "Saving..." : isEditing ? "Update Person" : "Add Person"}
      </Button>
    </div>
  );
};

export default FormActions;
