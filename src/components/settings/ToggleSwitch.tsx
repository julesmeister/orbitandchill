/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Switch } from "@/components/base/switch/switch";

interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  disabled?: boolean;
  className?: string;
  label: string;
}

export default function ToggleSwitch({ 
  enabled, 
  onChange, 
  disabled = false,
  className = '',
  label
}: ToggleSwitchProps) {
  return (
    <Switch aria-label={label} isSelected={enabled} onChange={onChange} isDisabled={disabled} className={className} />
  );
}