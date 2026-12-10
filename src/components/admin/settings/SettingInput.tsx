/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { Input } from "@/components/base/input/input";
import { NumberField } from "@/components/base/number-field/number-field";
import { Switch } from "@/components/base/switch/switch";
import { Textarea } from "@/components/base/textarea/textarea";
import { AdminSetting } from "@/types/adminSettings";
import { getSettingDisplayName, getSettingPlaceholder } from "@/utils/adminSettings";

interface SettingInputProps {
  setting: AdminSetting;
  value: any;
  isEdited: boolean;
  onChange: (key: string, value: any, type: string) => void;
}

export default function SettingInput({ setting, value, isEdited, onChange }: SettingInputProps) {
  const handleChange = (newValue: any) => {
    onChange(setting.key, newValue, setting.type);
  };
  const label = getSettingDisplayName(setting.key);
  const placeholder = getSettingPlaceholder(setting);

  switch (setting.type) {
    case "boolean":
      return (
        <Switch size="sm" aria-label={label} isSelected={!!value} onChange={handleChange}>
          {value ? "Enabled" : "Disabled"}
        </Switch>
      );

    case "number":
      return (
        <NumberField
          aria-label={label}
          value={value === "" || value == null ? Number.NaN : Number(value)}
          onChange={(next) => handleChange(Number.isNaN(next) ? 0 : next)}
          placeholder={placeholder}
        />
      );

    case "json":
      return (
        <Textarea
          aria-label={label}
          value={typeof value === "string" ? value : JSON.stringify(value, null, 2)}
          onChange={(next) => {
            try {
              handleChange(JSON.parse(next));
            } catch {
              handleChange(next);
            }
          }}
          rows={4}
          placeholder={placeholder}
          fieldClassName="[&_textarea]:font-mono [&_textarea]:text-body-2-regular"
        />
      );

    default:
      return (
        <Input
          aria-label={label}
          type={setting.key.includes("password") ? "password" : "text"}
          value={value == null ? "" : String(value)}
          onChange={handleChange}
          placeholder={placeholder}
        />
      );
  }
}
