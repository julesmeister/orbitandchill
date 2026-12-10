/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import type { ReactNode } from "react";
import { RiBookmarkFill, RiBookmarkLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Popover, PopoverHeader, PopoverTrigger } from "@/components/base/popover/popover";
import { eventScoreColor } from "@/components/events/eventPresentation";
import { getPlanetaryDignity } from "@/utils/astrologicalInterpretations";
import type { AstrologicalEvent } from "@/store/eventsStore";

interface ScoreTooltipProps {
  children: ReactNode;
  event: AstrologicalEvent;
  position?: "top" | "bottom" | "left" | "right";
  delay?: number;
  simplified?: boolean;
  onToggleBookmark?: (eventId: string) => void;
}

export default function ScoreTooltip({ children, event, position = "top", simplified = false, onToggleBookmark }: ScoreTooltipProps) {
  return (
    <PopoverTrigger>
      <Button variant="ghost" className="h-auto min-w-0 p-0 text-start [&>span]:px-0" aria-label={`Details for ${event.title}`} onClick={(e) => e.stopPropagation()}>{children}</Button>
      <Popover placement={position} showArrow>
        <ScoreDetails event={event} simplified={simplified} onToggleBookmark={onToggleBookmark} />
      </Popover>
    </PopoverTrigger>
  );
}

function ScoreDetails({ event, simplified, onToggleBookmark }: Pick<ScoreTooltipProps, "event" | "simplified" | "onToggleBookmark">) {
  const harmonious = event.aspects?.filter((aspect) => ["trine", "sextile", "conjunction"].some((type) => aspect.toLowerCase().includes(type))).length || 0;
  const challenging = event.aspects?.filter((aspect) => ["square", "opposition", "quincunx", "semi-square", "sesquiquadrate"].some((type) => aspect.toLowerCase().includes(type))).length || 0;
  const neutral = (event.aspects?.length || 0) - harmonious - challenging;
  const aspectSummary = [harmonious && `${harmonious} harmonious`, neutral && `${neutral} neutral`, challenging && `${challenging} challenging`].filter(Boolean).join(", ");
  const positions = (event.planetaryPositions || []).flatMap((position) => {
    const match = position.match(/^([A-Za-z-]+)\s+in\s+([A-Za-z]+)(?:\s*\([^)]*\))?$/i);
    if (!match) return [];
    const dignities = match[1].split("-").map((planet) => getPlanetaryDignity(planet.toLowerCase().trim(), match[2].toLowerCase())).filter((dignity) => dignity !== "neutral");
    return dignities.length ? [{ position, dignities }] : [];
  });
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
  };

  return (
    <>
        <div className="flex items-start justify-between gap-3">
          <PopoverHeader title={event.title} description={simplified ? undefined : `${event.score}/10 · ${event.type}`} />
          {onToggleBookmark && <Button variant={event.isBookmarked ? "primary" : "secondary"} size="small" iconOnly leadingIcon={event.isBookmarked ? RiBookmarkFill : RiBookmarkLine} aria-label={event.isBookmarked ? "Remove bookmark" : "Bookmark event"} onClick={(e) => { e.stopPropagation(); onToggleBookmark(event.id); }} />}
        </div>
        {!simplified && <Chip color={eventScoreColor(event.score)} variant="caption" className="self-start">{event.score} / 10</Chip>}
        {aspectSummary && <div><p className="text-caption-1-semibold text-text-tertiary">ASPECTS</p><p className="mt-1 text-body-2-regular text-text-secondary">{aspectSummary}</p></div>}
        {positions.length > 0 && <div><p className="text-caption-1-semibold text-text-tertiary">PLANETARY POSITIONS</p><div className="mt-1 flex flex-col gap-1">{positions.map(({ position: value, dignities }, index) => <div key={`${value}-${index}`} className="flex flex-wrap items-center justify-between gap-2 text-body-2-regular text-text-secondary"><span>{value}</span><span className="flex flex-wrap gap-1">{dignities.map((dignity, i) => <Chip key={`${dignity}-${i}`} color={dignity === "rulership" || dignity === "exaltation" ? "lime" : "yellow"} variant="caption">{dignity}</Chip>)}</span></div>)}</div></div>}
        {event.timeWindow && <div><p className="text-caption-1-semibold text-text-tertiary">TIME WINDOW</p><p className="mt-1 text-body-2-regular text-text-secondary">{formatTime(event.timeWindow.startTime)} - {formatTime(event.timeWindow.endTime)}</p><p className="text-body-2-regular text-text-secondary">Duration: {event.timeWindow.duration}</p></div>}
        {event.description && <div><p className="text-caption-1-semibold text-text-tertiary">DESCRIPTION</p><p className="mt-1 text-body-2-regular text-text-secondary">{event.description}</p></div>}
    </>
  );
}
