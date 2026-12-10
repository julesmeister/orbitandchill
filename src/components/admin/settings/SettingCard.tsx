/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { memo } from "react";
import { RiInformationLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { AdminSetting } from "@/types/adminSettings";
import { getSettingDisplayName, isAdvancedSetting } from "@/utils/adminSettings";
import { cx } from "@/utils/cx";
import SettingInput from "./SettingInput";

interface SettingCardProps {
  setting: AdminSetting;
  value: any;
  isEdited: boolean;
  showAdvanced: boolean;
  onChange: (key: string, value: any, type: string) => void;
}

function SettingCard({ setting, value, isEdited, showAdvanced, onChange }: SettingCardProps) {
  const isAdvanced = isAdvancedSetting(setting);

  if (isAdvanced && !showAdvanced) {
    return null;
  }

  return (
    <div
      className={cx(
        "flex flex-col gap-3 rounded-2xl border p-4",
        isEdited ? "border-accent-300 bg-accent-50" : "border-border-button-default bg-background-primary-default",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-body-medium text-text-primary">
          {getSettingDisplayName(setting.key)}
          {setting.isRequired && (
            <span aria-hidden className="ms-0.5 text-text-error-primary">
              *
            </span>
          )}
        </span>
        {isAdvanced && (
          <Chip variant="caption" color="neutral">
            Advanced
          </Chip>
        )}
        {isEdited && (
          <Chip variant="caption" color="yellow">
            Modified
          </Chip>
        )}
      </div>

      {setting.description && (
        <div className="flex items-start gap-2 text-body-2-regular text-text-secondary">
          <RiInformationLine aria-hidden className="mt-0.5 size-4 shrink-0 text-foreground-icon-tertiary" />
          <span>{setting.description}</span>
        </div>
      )}

      <SettingInput setting={setting} value={value} isEdited={isEdited} onChange={onChange} />

      <div className="flex items-center justify-between gap-2 border-t border-separator-border pt-2">
        <span className="truncate font-mono text-caption-1-regular text-text-tertiary">{setting.key}</span>
        <Chip variant="caption" color="soft" className="font-mono">
          {setting.type}
        </Chip>
      </div>
    </div>
  );
}

export default memo(SettingCard);
