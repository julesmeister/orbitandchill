/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useRef, useState } from "react";
import { parseDate } from "@internationalized/date";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";

interface DateParts {
  month: string;
  day: string;
  year: string;
}

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  fieldClassName?: string;
}

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function isValidBirthDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const year = Number(date.slice(0, 4));
  if (year < 1900 || year > 2030) return false;
  try {
    return parseDate(date).toString() === date;
  } catch {
    return false;
  }
}

export function birthDateFromParts({ month, day, year }: DateParts): string {
  if (!month || !day || !/^\d{4}$/.test(year)) return "";
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  return isValidBirthDate(date) ? date : "";
}

function partsFromDate(value: string): DateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match
    ? { year: match[1], month: String(Number(match[2])), day: String(Number(match[3])) }
    : { month: "", day: "", year: "" };
}

export default function DateInput({ value, onChange, fieldClassName }: DateInputProps) {
  const [parts, setParts] = useState(() => partsFromDate(value));
  const lastEmitted = useRef(value);

  useEffect(() => {
    if (value !== lastEmitted.current) {
      setParts(partsFromDate(value));
      lastEmitted.current = value;
    }
  }, [value]);

  const update = (field: keyof DateParts, next: string) => {
    const updated = { ...parts, [field]: next };
    const date = birthDateFromParts(updated);
    setParts(updated);
    lastEmitted.current = date;
    onChange(date);
  };
  const invalid = Boolean(parts.month && parts.day && parts.year.length === 4 && !birthDateFromParts(parts));

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        <Select
          label="Month"
          placeholder="Month"
          isRequired
          className="col-span-2 min-w-0"
          triggerClassName="h-9 border-transparent bg-background-secondary-default shadow-none hover:bg-background-secondary-default [&_[data-placeholder]]:text-text-tertiary"
          selectedKey={parts.month || null}
          onSelectionChange={(key) => update("month", key == null ? "" : String(key))}
        >
          {months.map((month, index) => <SelectItem key={month} id={String(index + 1)}>{month}</SelectItem>)}
        </Select>
        <Input label="Day" placeholder="DD" isRequired inputMode="numeric" maxLength={2} fieldClassName={fieldClassName} value={parts.day} onChange={(v) => update("day", v.replace(/\D/g, "").slice(0, 2))} />
        <Input label="Year" placeholder="YYYY" isRequired inputMode="numeric" maxLength={4} className="col-span-2" fieldClassName={fieldClassName} value={parts.year} onChange={(v) => update("year", v.replace(/\D/g, "").slice(0, 4))} />
      </div>
      {invalid && <p role="alert" className="text-body-2-regular text-text-error-primary">Enter a valid birth date between 1900 and 2030.</p>}
    </div>
  );
}
