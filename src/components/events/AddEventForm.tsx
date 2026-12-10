/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { Time, parseDate } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import { RiCloseLine, RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { TimeField } from "@/components/base/time-field/time-field";
import { cx } from "@/utils/cx";
import { NewEvent } from "../../hooks/useEventForm";

interface AddEventFormProps {
  newEvent: NewEvent;
  setNewEvent: (event: NewEvent) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
  isAnalyzing: boolean;
}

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

const SpinIcon = ({ className }: { className?: string }) => (
  <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />
);

export default function AddEventForm({ newEvent, setNewEvent, onSubmit, onClose, isAnalyzing }: AddEventFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    if (!newEvent.title.trim() || !newEvent.date) {
      e.preventDefault();
      return;
    }
    onSubmit(e);
  };

  return (
    <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-6 shadow-xs" data-add-form>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-title-3-semibold text-text-primary">Add Manual Event</h3>
        <Button type="button" variant="ghost" size="small" iconOnly leadingIcon={RiCloseLine} aria-label="Close" onClick={onClose} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Event Title" placeholder="Enter event title..." isRequired value={newEvent.title} onChange={(v: string) => setNewEvent({ ...newEvent, title: v })} />

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Date</span>
          <DatePicker aria-label="Event date" value={toDate(newEvent.date)} onChange={(d) => setNewEvent({ ...newEvent, date: d ? d.toString() : "" })} />
        </div>

        <TimeField label="Time (Optional)" value={toTime(newEvent.time)} onChange={(t) => setNewEvent({ ...newEvent, time: t ? fromTime(t) : "" })} />

        <div>
          <span className="mb-2 block text-body-medium text-text-primary">Description (Optional)</span>
          <Textarea aria-label="Description" placeholder="Brief description..." rows={3} value={newEvent.description} onChange={(v: string) => setNewEvent({ ...newEvent, description: v })} />
        </div>

        <Button type="submit" variant="primary" className="w-full" disabled={isAnalyzing} leadingIcon={isAnalyzing ? SpinIcon : undefined}>
          {isAnalyzing ? "Analyzing..." : "Add Event"}
        </Button>
      </form>
    </div>
  );
}
