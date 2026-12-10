/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import type { AstrologicalEvent } from "@/types/events";
import type { CalendarDay as CalendarDayType } from "./utils/calendarUtils";
import EventItem from "./EventItem";
import AspectItem from "./AspectItem";

interface CalendarDayProps {
  day: CalendarDayType;
  index: number;
  showAspects: boolean;
  handleEventClick: (event: AstrologicalEvent) => void;
  toggleBookmark: (eventId: string) => void;
}

export default function CalendarDay({ day, index, showAspects, handleEventClick, toggleBookmark }: CalendarDayProps) {
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [showAllAspects, setShowAllAspects] = useState(false);
  const limit = 5;
  return (
    <div className={cx("relative min-h-32 border-b border-border-table p-2", index % 7 !== 6 && "border-e", day.isCurrentMonth ? "bg-background-primary-default" : "bg-background-secondary-default")}>
      <div className="flex items-center justify-between gap-1">
        <span className={cx("text-body-2-semibold", day.isCurrentMonth ? "text-text-primary" : "text-text-tertiary")}>{day.date.getDate()}</span>
        {day.hasOptimalTiming && <span className="size-2 rounded-full bg-status-lime-text" title="Favorable election: score 8 or higher" aria-label="Favorable election" />}
      </div>
      {day.events.slice(0, showAllEvents ? day.events.length : limit).map((event) => <EventItem key={event.id} event={event} handleEventClick={handleEventClick} toggleBookmark={toggleBookmark} />)}
      {day.events.length > limit && <Button variant="ghost" size="xs" className="mt-1 w-full" aria-expanded={showAllEvents} onClick={() => setShowAllEvents(!showAllEvents)}>{showAllEvents ? "Show less" : `+${day.events.length - limit} more`}</Button>}
      {showAspects && day.dailyAspects.slice(0, showAllAspects ? day.dailyAspects.length : limit).map((aspect, aspectIndex) => <AspectItem key={`aspect-${aspectIndex}`} aspect={aspect} aspectIndex={aspectIndex} day={day.date} />)}
      {showAspects && day.dailyAspects.length > limit && <Button variant="ghost" size="xs" className="mt-1 w-full" aria-expanded={showAllAspects} onClick={() => setShowAllAspects(!showAllAspects)}>{showAllAspects ? "Show less" : `+${day.dailyAspects.length - limit} aspects`}</Button>}
    </div>
  );
}
