"use client";

import React from "react";
import { Input } from "@/components/base/input/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";

interface HoraryTimeInputProps {
  timeInput: { hours: string; minutes: string; period: string };
  onTimeChange: (field: "hours" | "minutes" | "period", value: string) => void;
}

const digitsOnly = (value: string, max: number) => value.replace(/\D/g, "").slice(0, max);

const HoraryTimeInput = React.memo(({ timeInput, onTimeChange }: HoraryTimeInputProps) => {
  const handleMinutes = (value: string) => {
    const digits = digitsOnly(value, 2);
    if (digits === "" || parseInt(digits, 10) <= 59) {
      onTimeChange("minutes", digits);
    }
  };

  const padMinutes = () => {
    if (timeInput.minutes.length === 1) {
      onTimeChange("minutes", timeInput.minutes.padStart(2, "0"));
    }
  };

  return (
    <div className="border-b border-separator-border p-4">
      <span className="mb-3 block text-body-medium text-text-primary">
        Time <span className="text-text-error-primary">*</span>
      </span>
      <div className="flex items-end gap-3">
        <div className="w-20">
          <Input label="Hour" placeholder="12" isRequired maxLength={2} value={timeInput.hours} onChange={(v: string) => onTimeChange("hours", digitsOnly(v, 2))} />
        </div>
        <span className="pb-2 text-title-3-semibold text-text-tertiary">:</span>
        <div className="w-20">
          <Input label="Minute" placeholder="00" isRequired maxLength={2} value={timeInput.minutes} onChange={handleMinutes} onBlur={padMinutes} />
        </div>
        <SegmentedControl
          aria-label="AM or PM"
          selectedKeys={[timeInput.period]}
          onSelectionChange={(keys) => {
            const next = Array.from(keys)[0];
            if (next === "AM" || next === "PM") {
              onTimeChange("period", next);
            }
          }}
        >
          <SegmentedControlItem id="AM">AM</SegmentedControlItem>
          <SegmentedControlItem id="PM">PM</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </div>
  );
});

HoraryTimeInput.displayName = "HoraryTimeInput";

export default HoraryTimeInput;
