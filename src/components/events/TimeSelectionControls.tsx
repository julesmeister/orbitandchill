/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiCheckLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";

interface TimeSelectionControlsProps {
  showAspects: boolean;
  aspectTimeOfDay: "morning" | "noon" | "evening" | "custom";
  customHour: number;
  showOnlyAllDay: boolean;
  setAspectTimeOfDay: (time: "morning" | "noon" | "evening" | "custom") => void;
  setCustomHour: (hour: number) => void;
  setShowOnlyAllDay: (show: boolean) => void;
}

export default function TimeSelectionControls({ showAspects, aspectTimeOfDay, customHour, showOnlyAllDay, setAspectTimeOfDay, setCustomHour, setShowOnlyAllDay }: TimeSelectionControlsProps) {
  if (!showAspects) return null;
  const times = [{ id: "morning", label: "9 AM" }, { id: "noon", label: "12 PM" }, { id: "evening", label: "6 PM" }, { id: "custom", label: "Custom" }] as const;
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-separator-border bg-background-secondary-default p-5 sm:px-6">
      <span className="flex items-center gap-2 text-body-2-medium text-text-secondary"><RiTimeLine aria-hidden="true" className="size-4" />Calculate aspects for</span>
      <div className="flex flex-wrap gap-1">{times.map(({ id, label }) => <Button key={id} variant={aspectTimeOfDay === id ? "primary" : "secondary"} size="small" aria-pressed={aspectTimeOfDay === id} onClick={() => setAspectTimeOfDay(id)}>{label}</Button>)}</div>
      {aspectTimeOfDay === "custom" && (
        <Select aria-label="Custom hour" selectedKey={String(customHour)} onSelectionChange={(key) => { if (key !== null) setCustomHour(Number(key)); }}>
          {Array.from({ length: 24 }, (_, hour) => <SelectItem key={hour} id={String(hour)}>{String(hour).padStart(2, "0")}:00</SelectItem>)}
        </Select>
      )}
      <Button variant={showOnlyAllDay ? "primary" : "secondary"} size="small" leadingIcon={RiCheckLine} aria-pressed={showOnlyAllDay} onClick={() => setShowOnlyAllDay(!showOnlyAllDay)}>All-day only</Button>
    </div>
  );
}
