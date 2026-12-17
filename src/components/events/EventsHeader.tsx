/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { Time, parseDate } from "@internationalized/date";
import type { CalendarDate } from "@internationalized/date";
import { RiAddLine, RiCalendarLine, RiCheckLine, RiCloseLine, RiFlashlightLine, RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { TimeField } from "@/components/base/time-field/time-field";
import { cx } from "@/utils/cx";
import type { AstrologicalEvent } from "../../types/events";

interface NewEvent {
  title: string;
  date: string;
  time: string;
  description: string;
}

interface TimingPriority {
  id: string;
  icon: string;
  label: string;
  description: string;
}

interface EventsHeaderProps {
  events: AstrologicalEvent[];
  showCalendar: boolean;
  showTimingOptions: boolean;
  showAddForm: boolean;
  isTimingGenerating: boolean;
  isAnalyzingEvent: boolean;
  selectedPriorities: string[];
  challengingEventsCount: number;
  newEvent: NewEvent;
  timingPriorities: TimingPriority[];
  setShowCalendar: (show: boolean) => void;
  setShowTimingOptions: (show: boolean) => void;
  setShowAddForm: (show: boolean) => void;
  setIsFormAnimating: (animating: boolean) => void;
  setNewEvent: (event: NewEvent) => void;
  handleGenerateOptimalTiming: () => void;
  handleAddEvent: (e: React.FormEvent) => Promise<void>;
  togglePriority: (priorityId: string) => void;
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

function StatTile({ label, value, tint }: { label: string; value: number; tint?: string }) {
  return (
    <div className="rounded-xl border border-border-button-default bg-background-primary-default px-5 py-3 shadow-xs" style={tint ? { backgroundColor: tint } : undefined}>
      <div className="text-title-1-semibold text-text-primary">{value}</div>
      <div className="text-body-2-regular text-text-secondary">{label}</div>
    </div>
  );
}

export default function EventsHeader({
  events,
  showCalendar,
  showTimingOptions,
  showAddForm,
  isTimingGenerating,
  isAnalyzingEvent,
  selectedPriorities,
  challengingEventsCount,
  newEvent,
  timingPriorities,
  setShowCalendar,
  setShowTimingOptions,
  setShowAddForm,
  setIsFormAnimating,
  setNewEvent,
  handleGenerateOptimalTiming,
  handleAddEvent,
  togglePriority,
}: EventsHeaderProps) {
  // Focus restoration helper for form inputs to prevent interaction blocking
  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    try {
      const target = e.target;
      setTimeout(() => {
        if (target && document.activeElement !== target) {
          target.focus();
        }
      }, 10);
    } catch (error) {
      console.warn("Focus restoration failed:", error);
    }
  };

  // Window focus reset to prevent input field blocking (same solution as delete buttons)
  const handleWindowFocusReset = async () => {
    setTimeout(async () => {
      try {
        window.blur();
        await new Promise((resolve) => setTimeout(resolve, 50));
        window.focus();
        if (document.activeElement && document.activeElement !== document.body) {
          (document.activeElement as HTMLElement).blur();
        }
        document.body.focus();
      } catch (error) {
        console.warn("Focus reset failed:", error);
      }
    }, 200);
  };

  const focusFix = (e: unknown) => handleInputFocus(e as React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>);

  const submitEvent = (e: React.FormEvent) => {
    if (!newEvent.title.trim() || !newEvent.date) {
      e.preventDefault();
      return;
    }
    void handleAddEvent(e);
  };

  const count = selectedPriorities.length;
  const generateLabel =
    showTimingOptions && count > 0
      ? "Generate " + count + " Timing" + (count > 1 ? "s" : "")
      : isTimingGenerating
        ? "Generating..."
        : "Generate Timing";

  return (
    <header className="border-b border-separator-border bg-background-secondary-default">
      <div className="mx-auto max-w-[1600px] px-6 pb-8 pt-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="mb-3 text-display-4-semibold text-text-primary">Events Dashboard</h1>
            <p className="mb-6 max-w-2xl text-body-regular text-text-secondary">
              Manage your astrological events and discover optimal timing for important life moments
            </p>
            <div className="flex flex-wrap gap-3">
              <StatTile label="Total Events" value={events.length} />
              <StatTile label="Favorable" value={events.filter((e) => e.type === "benefic").length} />
              <StatTile label="AI Generated" value={events.filter((e) => e.isGenerated).length} />
              {challengingEventsCount > 0 && (
                <StatTile label="Challenging" value={challengingEventsCount} tint="var(--color-brand-yellow)" />
              )}
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 lg:w-64">
            <Button type="button" variant={showCalendar ? "primary" : "secondary"} className="w-full" leadingIcon={RiCalendarLine} onClick={() => setShowCalendar(!showCalendar)}>
              {showCalendar ? "Hide Calendar" : "Show Calendar"}
            </Button>
            <Button
              type="button"
              variant="primary"
              className="w-full"
              disabled={isTimingGenerating}
              leadingIcon={isTimingGenerating ? SpinIcon : RiFlashlightLine}
              onClick={() => {
                if (showTimingOptions) {
                  handleGenerateOptimalTiming();
                } else {
                  setShowTimingOptions(!showTimingOptions);
                  setShowAddForm(false);
                }
              }}
            >
              {generateLabel}
            </Button>
            <Button
              type="button"
              variant={showAddForm ? "secondary" : "primary"}
              className="w-full"
              leadingIcon={showAddForm ? RiCloseLine : RiAddLine}
              onClick={() => {
                setShowAddForm(!showAddForm);
                if (!showAddForm) {
                  setShowTimingOptions(false);
                }
                setIsFormAnimating(true);
                setTimeout(() => setIsFormAnimating(false), 300);
                handleWindowFocusReset();
              }}
            >
              {showAddForm ? "Cancel Event" : "Add Event"}
            </Button>
          </div>
        </div>
      </div>

      <div className={cx("overflow-hidden transition-all duration-300 ease-in-out", showAddForm ? "max-h-[520px] pb-8" : "max-h-0")}>
        <form onSubmit={submitEvent} className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 px-6 md:grid-cols-2 lg:grid-cols-4">
          <Input label="Event Title" placeholder="Enter event name" isRequired value={newEvent.title} onChange={(v: string) => setNewEvent({ ...newEvent, title: v })} onFocus={focusFix} />
          <div>
            <span className="mb-2 block text-body-medium text-text-primary">Date</span>
            <DatePicker aria-label="Event date" value={toDate(newEvent.date)} onChange={(d) => setNewEvent({ ...newEvent, date: d ? d.toString() : "" })} />
          </div>
          <TimeField label="Time (Optional)" value={toTime(newEvent.time)} onChange={(t) => setNewEvent({ ...newEvent, time: t ? fromTime(t) : "" })} />
          <div className="hidden lg:block" />
          <div className="lg:col-span-3">
            <span className="mb-2 block text-body-medium text-text-primary">Description</span>
            <Textarea aria-label="Description" rows={3} placeholder="Describe the astrological significance..." value={newEvent.description} onChange={(v: string) => setNewEvent({ ...newEvent, description: v })} onFocus={focusFix} />
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="primary" className="w-full" disabled={isAnalyzingEvent} leadingIcon={isAnalyzingEvent ? SpinIcon : undefined}>
              {isAnalyzingEvent ? "Analyzing..." : "Create Event"}
            </Button>
          </div>
        </form>
      </div>

      <div className={cx("overflow-hidden transition-all duration-300 ease-in-out", showTimingOptions ? "max-h-[560px] pb-8" : "max-h-0")}>
        <div className="mx-auto max-w-[1600px] px-6">
          <h3 className="mb-4 text-title-3-semibold text-text-primary">What would you like to prioritize?</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {timingPriorities.map((priority) => {
              const selected = selectedPriorities.includes(priority.id);
              return (
                <Button
                  key={priority.id}
                  type="button"
                  variant={selected ? "primary" : "secondary"}
                  className="h-auto w-full whitespace-normal py-4"
                  trailingIcon={selected ? RiCheckLine : undefined}
                  onClick={() => togglePriority(priority.id)}
                >
                  <span className="flex flex-col items-center gap-1 text-center">
                    <span className="text-2xl">{priority.icon}</span>
                    <span className="text-body-semibold">{priority.label}</span>
                    <span className="text-caption-1-regular opacity-75">{priority.description}</span>
                  </span>
                </Button>
              );
            })}
          </div>
          {count > 0 && (
            <p className="mt-6 text-center text-body-2-regular text-text-secondary">
              Selected {count} priorit{count === 1 ? "y" : "ies"}. Click the Generate button above to create your personalized timing map!
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
