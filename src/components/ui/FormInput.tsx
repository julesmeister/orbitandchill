"use client";
import React from "react";
import { Time, parseDate } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { Input } from "@/components/base/input/input";
import { TimeField } from "@/components/base/time-field/time-field";

interface FormInputProps {
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

/** Callers still read e.target.value, so hand them a minimal event with the new value. */
const asEvent = (value: string) =>
  ({ target: { value }, currentTarget: { value } }) as unknown as React.ChangeEvent<HTMLInputElement>;

function toDate(value: string): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value.slice(0, 10));
  } catch {
    return null;
  }
}

function toTime(value: string): Time | null {
  if (!value) return null;
  const parts = value.split(":");
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return null;
  return new Time(hour, minute);
}

function fromTime(value: Time): string {
  return String(value.hour).padStart(2, "0") + ":" + String(value.minute).padStart(2, "0");
}

export default function FormInput({ label, type = "text", value, onChange, placeholder, required = false, className = "" }: FormInputProps) {
  if (type === "date") {
    return (
      <div className={className}>
        <span className="mb-1.5 block text-body-medium text-text-primary">
          {label}
          {required ? " *" : ""}
        </span>
        <DatePicker aria-label={label} value={toDate(value)} onChange={(d) => onChange(asEvent(d ? d.toString() : ""))} />
      </div>
    );
  }
  if (type === "time") {
    return (
      <div className={className}>
        <TimeField label={label} value={toTime(value)} onChange={(t) => onChange(asEvent(t ? fromTime(t) : ""))} />
      </div>
    );
  }
  return (
    <div className={className}>
      <Input
        label={label}
        type={type as "text"}
        placeholder={placeholder}
        isRequired={required}
        value={value}
        onChange={(v: string) => onChange(asEvent(v))}
      />
    </div>
  );
}
