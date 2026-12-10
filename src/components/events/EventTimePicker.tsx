/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { Time } from "@internationalized/date";
import { RiArrowLeftSLine, RiArrowRightSLine, RiInformationLine, RiStarFill, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { TimeField } from "@/components/base/time-field/time-field";
import { formatTime12Hour } from "../../utils/timeNavigation";
import { getDefaultTimeOptions } from "../../utils/timeOptions";

interface EventTimePickerProps {
  selectedTime: string;
  onTimeChange: (time: string) => void;
  minuteIncrement: number;
  onMinuteIncrementChange: (increment: string) => void;
  onNavigateMinutes: (direction: "prev" | "next") => void;
  isOptimal: boolean;
  eventTime: string;
  startTime?: string | null;
  endTime?: string | null;
  duration?: string | null;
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

export default function EventTimePicker({
  selectedTime,
  onTimeChange,
  minuteIncrement,
  onMinuteIncrementChange,
  onNavigateMinutes,
  isOptimal,
  eventTime,
  startTime,
  endTime,
  duration,
}: EventTimePickerProps) {
  const timeOptions = getDefaultTimeOptions();
  const hasWindow = Boolean(startTime && endTime && duration);
  const windowText = hasWindow ? "Window: " + formatTime12Hour(startTime as string) + " - " + formatTime12Hour(endTime as string) + " (" + duration + ")" : "";

  return (
    <div className="overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs">
      <div className="border-b border-separator-border px-6 py-4" style={{ backgroundColor: "var(--color-brand-sky)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-title-3-semibold text-text-primary">Select Event Time</h3>
          <div className="flex flex-wrap items-center gap-2">
            {isOptimal && (
              <div className="flex items-center gap-2 rounded-xl bg-text-primary px-3 py-1.5 text-text-white">
                <RiStarFill aria-hidden="true" className="size-4" />
                <span className="text-body-medium">Optimal: {formatTime12Hour(eventTime)}</span>
                {hasWindow && <span className="border-s border-text-white/30 ps-2 text-caption-1-regular">{windowText}</span>}
              </div>
            )}
            {!isOptimal && hasWindow && (
              <div className="flex items-center gap-2 rounded-xl border border-border-button-default bg-background-primary-default px-3 py-1.5 text-text-primary">
                <RiTimeLine aria-hidden="true" className="size-4" />
                <span className="text-body-medium">{windowText}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {timeOptions.map((option) => {
            const isSelected = selectedTime === option.value;
            const isOptimalTime = isOptimal && option.value === eventTime;
            return (
              <div key={option.value} className="relative">
                <Button type="button" variant={isSelected ? "primary" : "secondary"} className="h-auto w-full py-3" onClick={() => onTimeChange(option.value)}>
                  <span className="flex flex-col items-center">
                    <span className="text-body-semibold">{option.display}</span>
                    <span className="text-caption-1-regular opacity-75">{option.label.split(" - ")[1]}</span>
                  </span>
                </Button>
                {isOptimalTime && (
                  <span className="absolute -end-1 -top-1 flex size-5 items-center justify-center rounded-full border border-border-button-default" style={{ backgroundColor: "var(--color-brand-yellow-strong)" }}>
                    <RiStarFill aria-hidden="true" className="size-3 text-text-primary" />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-wrap items-end gap-3">
            <TimeField label="Custom Time" value={toTime(selectedTime)} onChange={(t) => { if (t) onTimeChange(fromTime(t)); }} />
            <div className="flex items-end gap-2">
              <Button type="button" variant="secondary" iconOnly leadingIcon={RiArrowLeftSLine} aria-label="Previous minute" title="Previous minute" onClick={() => onNavigateMinutes("prev")} />
              <div className="w-20">
                <Input aria-label="Minute increment" maxLength={2} value={String(minuteIncrement)} onChange={(v: string) => onMinuteIncrementChange(v.replace(/\D/g, ""))} />
              </div>
              <span className="pb-2 text-body-medium text-text-secondary">mins</span>
              <Button type="button" variant="secondary" iconOnly leadingIcon={RiArrowRightSLine} aria-label="Next minute" title="Next minute" onClick={() => onNavigateMinutes("next")} />
            </div>
          </div>
          {isOptimal && (
            <div className="flex items-center gap-2 rounded-xl border border-border-button-default px-3 py-2 text-text-primary" style={{ backgroundColor: "var(--color-brand-yellow)" }}>
              <RiInformationLine aria-hidden="true" className="size-4" />
              <span className="text-body-medium">Optimal timing based on planetary positions</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
