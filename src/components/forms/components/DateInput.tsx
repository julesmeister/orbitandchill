"use client";

import React from "react";
import { Input } from "@/components/base/input/input";
import { Select, SelectItem } from "@/components/base/select/select";

interface DateInputProps {
  dateInput: { month: string; day: string; year: string };
  onDateChange: (field: "month" | "day" | "year", value: string) => void;
  required?: boolean;
}

const months = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const digitsOnly = (value: string, max: number) => value.replace(/\D/g, "").slice(0, max);

export const DateInput: React.FC<DateInputProps> = ({ dateInput, onDateChange, required = false }) => {
  return (
    <div className="border-b border-separator-border p-4">
      <span className="mb-3 block text-body-medium text-text-primary">
        Date of Birth{required ? " *" : ""}
      </span>
      <div className="grid grid-cols-5 items-start gap-3">
        <div className="col-span-2">
          <Select
            label="Month"
            placeholder="Month"
            isRequired={required}
            className="w-full"
            selectedKey={dateInput.month || null}
            onSelectionChange={(key) => onDateChange("month", key === null || key === undefined ? "" : String(key))}
          >
            {months.map((month) => (
              <SelectItem key={month.value} id={month.value}>
                {month.label}
              </SelectItem>
            ))}
          </Select>
        </div>
        <div>
          <Input
            label="Day"
            placeholder="DD"
            isRequired={required}
            maxLength={2}
            value={dateInput.day}
            onChange={(v: string) => onDateChange("day", digitsOnly(v, 2))}
          />
        </div>
        <div className="col-span-2">
          <Input
            label="Year"
            placeholder="YYYY"
            isRequired={required}
            maxLength={4}
            value={dateInput.year}
            onChange={(v: string) => onDateChange("year", digitsOnly(v, 4))}
          />
        </div>
      </div>
    </div>
  );
};

export default DateInput;
