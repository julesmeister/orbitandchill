/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiBookmarkFill, RiBookmarkLine, RiDeleteBinLine, RiEditLine } from "@remixicon/react";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/buttons/button-group";
import { Chip } from "@/components/base/badges/chip";
import ScoreTooltip from "@/components/reusable/ScoreTooltip";
import { eventScoreColor, eventTypeColor } from "@/components/events/eventPresentation";
import { getEventTypeDisplay } from "@/utils/events/eventFormattingUtils";
import type { AstrologicalEvent } from "@/types/events";

export function EventTypeChip({ event }: { event: AstrologicalEvent }) {
  return <Chip color={eventTypeColor(event.type)} variant="caption">{getEventTypeDisplay(event.type).text}</Chip>;
}

export function EventScore({ event, toggleBookmark }: { event: AstrologicalEvent; toggleBookmark: (id: string) => void }) {
  return (
    <ScoreTooltip event={event} position="left" onToggleBookmark={toggleBookmark}>
      <span className="inline-flex items-center gap-1 pe-2">
        <Chip color={eventScoreColor(event.score)} variant="caption">{event.score}</Chip>
        <span className="text-caption-1-regular text-text-tertiary">/ 10</span>
      </span>
    </ScoreTooltip>
  );
}

export function EventActions({ event, selectedTab, toggleBookmark, deleteEvent, handleRenameEvent }: {
  event: AstrologicalEvent;
  selectedTab: string;
  toggleBookmark: (id: string) => void;
  deleteEvent: (id: string) => void;
  handleRenameEvent: (id: string, title: string) => void;
}) {
  const bookmarkLabel = event.isBookmarked ? "Remove bookmark" : "Bookmark event";
  return (
    <div className="flex justify-end">
      <ButtonGroup size="small" aria-label="Event actions">
        {selectedTab !== "manual" && (
          <ButtonGroupItem selected={event.isBookmarked} size="small" iconOnly leadingIcon={event.isBookmarked ? RiBookmarkFill : RiBookmarkLine} aria-label={bookmarkLabel} aria-pressed={Boolean(event.isBookmarked)} data-bookmarked={Boolean(event.isBookmarked)} title={bookmarkLabel} onClick={(e) => { e.stopPropagation(); toggleBookmark(event.id); }} />
        )}
        {(selectedTab === "bookmarked" || selectedTab === "manual") && (
          <ButtonGroupItem size="small" iconOnly leadingIcon={RiEditLine} aria-label="Rename event" title="Rename event" onClick={(e) => { e.stopPropagation(); handleRenameEvent(event.id, event.title); }} />
        )}
        <ButtonGroupItem size="small" iconOnly leadingIcon={RiDeleteBinLine} aria-label="Delete event" title="Delete event" onClick={(e) => { e.stopPropagation(); deleteEvent(event.id); }} />
      </ButtonGroup>
    </div>
  );
}
