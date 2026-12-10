"use client";

import React from "react";
import { Time } from "@internationalized/date";
import { TimeField } from "@/components/base/time-field/time-field";
import { useSequentialChanges } from "./useSequentialChanges";

type TimePart = "hours" | "minutes" | "period";

interface TimeInputProps {
  timeInput: { hours: string; minutes: string; period: "AM" | "PM" };
  onTimeChange: (field: TimePart, value: string) => void;
  required?: boolean;
}

const PART_ORDER: TimePart[] = ["period", "hours", "minutes"];

function toTime(input: { hours: string; minutes: string; period: "AM" | "PM" }): Time | null {
  if (input.hours === "" || input.minutes === "") return null;
  const h = Number(input.hours);
  const m = Number(input.minutes);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 1 || h > 12 || m < 0 || m > 59) return null;
  return new Time((h % 12) + (input.period === "PM" ? 12 : 0), m);
}

export const TimeInput: React.FC<TimeInputProps> = ({ timeInput, onTimeChange, required = false }) => {
  const enqueue = useSequentialChanges<TimePart>(onTimeChange);
  const value = toTime(timeInput);

  const handleChange = (next: { hour: number; minute: number } | null) => {
    const target: Record<TimePart, string> = next
      ? {
          period: next.hour >= 12 ? "PM" : "AM",
          hours: String(next.hour % 12 || 12),
          minutes: String(next.minute).padStart(2, "0"),
        }
      : { period: timeInput.period, hours: "", minutes: "" };
    const changes = PART_ORDER.filter((part) => timeInput[part] !== target[part]).map((part) => ({ field: part, value: target[part] }));
    enqueue(changes);
  };

  return (
    <div className="border-b border-separator-border p-4">
      <TimeField
        label={"Time of Birth" + (required ? " *" : "")}
        hourCycle={12}
        isRequired={required}
        value={value}
        onChange={(next) => handleChange(next)}
        hint="Type the hour and minutes, then A or P."
      />
    </div>
  );
};

export default TimeInput;
