/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { RiRefreshLine, RiSaveLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";

interface SettingsHeaderProps {
  hasUnsavedChanges: boolean;
  editedSettingsCount: number;
  isResetting: boolean;
  isSaving: boolean;
  onReset: () => void;
  onSave: () => void;
}

export default function SettingsHeader({
  hasUnsavedChanges,
  editedSettingsCount,
  isResetting,
  isSaving,
  onReset,
  onSave,
}: SettingsHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-semibold text-text-primary">Admin Settings</h1>
        <p className="text-body-regular text-text-secondary">Configure application settings and system behavior</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {hasUnsavedChanges && (
          <Chip variant="caption" color="yellow" role="status">
            {editedSettingsCount} unsaved change{editedSettingsCount !== 1 ? "s" : ""}
          </Chip>
        )}
        <Button variant="secondary" size="small" leadingIcon={RiRefreshLine} onClick={onReset} disabled={isResetting}>
          {isResetting ? "Resetting..." : "Reset to Defaults"}
        </Button>
        <Button
          variant="primary"
          size="small"
          leadingIcon={RiSaveLine}
          onClick={onSave}
          disabled={isSaving || !hasUnsavedChanges}
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
