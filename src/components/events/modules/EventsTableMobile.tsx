/* eslint-disable @typescript-eslint/no-unused-vars */
import { LinkButton } from "@/components/base/buttons/link-button";
import { Chip } from "@/components/base/badges/chip";
import type { AstrologicalEvent } from "@/types/events";
import { formatEventDate, formatEventTime } from "@/utils/events/eventFormattingUtils";
import { EventActions, EventScore, EventTypeChip } from "./EventListParts";
import type { EventsTableDesktopProps } from "./EventsTableDesktop";

export type EventsTableMobileProps = EventsTableDesktopProps;

export function EventsTableMobile({ paginatedEvents, selectedTab, currentUserId, toggleBookmark, deleteEvent, handleRenameEvent, handleEventClick }: EventsTableMobileProps) {
  return (
    <div className="divide-y divide-separator-border md:hidden">
      {paginatedEvents.map((event: AstrologicalEvent) => (
        <article key={event.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <LinkButton variant="secondary" className="min-w-0 max-w-full justify-start whitespace-normal text-start text-text-primary [&>span]:break-words" onClick={() => handleEventClick(event)}>{event.title}</LinkButton>
              {event.isGenerated && event.userId !== currentUserId && <Chip color="blue" variant="caption" className="ms-2">Shared</Chip>}
            </div>
            <EventScore event={event} toggleBookmark={toggleBookmark} />
          </div>
          {event.description && <p className="mt-2 line-clamp-2 text-body-2-regular text-text-secondary">{event.description}</p>}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <EventTypeChip event={event} />
              <span className="text-caption-1-regular text-text-secondary">{formatEventDate(event.date)}{event.time && ` · ${formatEventTime(event.time)}`}</span>
            </div>
            <EventActions event={event} selectedTab={selectedTab} toggleBookmark={toggleBookmark} deleteEvent={deleteEvent} handleRenameEvent={handleRenameEvent} />
          </div>
        </article>
      ))}
    </div>
  );
}
