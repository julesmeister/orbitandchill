"use client";

import React from "react";
import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { useSequentialChanges } from "./useSequentialChanges";

type DateField = "month" | "day" | "year";

interface DateInputProps {
  dateInput: { month: string; day: string; year: string };
  onDateChange: (field: DateField, value: string) => void;
  required?: boolean;
}

const MIN_DATE = new CalendarDate(1900, 1, 1);
const FIELD_ORDER: DateField[] = ["year", "month", "day"];

function toCalendarDate(input: { month: string; day: string; year: string }): CalendarDate | null {
  const y = Number(input.year);
  const m = Number(input.month);
  const d = Number(input.day);
  if (input.year.length !== 4 || !Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (m < 1 || m > 12 || d < 1) return null;
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return new CalendarDate(y, m, d);
}

export const DateInput: React.FC<DateInputProps> = ({ dateInput, onDateChange, required = false }) => {
  const enqueue = useSequentialChanges<DateField>(onDateChange);
  const value = toCalendarDate(dateInput);

  const handleChange = (next: { year: number; month: number; day: number } | null) => {
    const target: Record<DateField, string> = next
      ? { year: String(next.year), month: String(next.month), day: String(next.day) }
      : { year: "", month: "", day: "" };
    const changes = FIELD_ORDER.filter((field) => dateInput[field] !== target[field]).map((field) => ({ field, value: target[field] }));
    enqueue(changes);
  };

  return (
    <div className="border-b border-separator-border p-4">
      <span className="mb-3 block text-body-medium text-text-primary">
        Date of Birth{required ? " *" : ""}
      </span>
      <DatePicker
        aria-label="Date of birth"
        className="w-full"
        value={value}
        minValue={MIN_DATE}
        maxValue={today(getLocalTimeZone())}
        onChange={(next) => handleChange(next)}
      />
      <p className="mt-2 text-caption-1-regular text-text-tertiary">
        Pick a day, or type the date in the box at the bottom of the calendar.
      </p>
    </div>
  );
};

export default DateInput;
