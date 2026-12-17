/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiBookmarkFill } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip, CHIP_COLORS } from "@/components/base/badges/chip";
import { eventScoreColor } from "@/components/events/eventPresentation";
import ScoreTooltip from "@/components/reusable/ScoreTooltip";
import type { AstrologicalEvent } from "@/store/eventsStore";
import { cx } from "@/utils/cx";

interface EventItemProps {
  event: AstrologicalEvent;
  handleEventClick: (event: AstrologicalEvent) => void;
  toggleBookmark: (eventId: string) => void;
}

export default function EventItem({ event, handleEventClick, toggleBookmark }: EventItemProps) {
  const formatTime = (time: string) => new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  const time = event.timeWindow ? `${formatTime(event.timeWindow.startTime)} - ${formatTime(event.timeWindow.endTime)}` : event.time ? formatTime(event.time) : null;
  return (
    <div className={cx("mt-2 rounded-lg p-2", CHIP_COLORS[eventScoreColor(event.score)])}>
      <div className="flex items-start gap-1">
        {event.isBookmarked && <RiBookmarkFill aria-label="Bookmarked" className="mt-1 size-3 shrink-0" />}
        <Button variant="ghost" className="h-auto min-w-0 flex-1 justify-start whitespace-normal p-0 text-start [&>span]:min-w-0 [&>span]:px-0" onClick={() => handleEventClick(event)}><span className="break-words text-caption-1-semibold">{event.title}</span></Button>
        <ScoreTooltip event={event} position="top" simplified onToggleBookmark={toggleBookmark}><Chip color={eventScoreColor(event.score)} variant="caption">{event.score}</Chip></ScoreTooltip>
      </div>
      {time && <p className="mt-1 text-caption-1-regular">{time}</p>}
    </div>
  );
}
