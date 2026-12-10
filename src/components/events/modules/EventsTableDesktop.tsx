/* eslint-disable @typescript-eslint/no-unused-vars */
import { LinkButton } from "@/components/base/buttons/link-button";
import { Chip } from "@/components/base/badges/chip";
import type { AstrologicalEvent } from "@/types/events";
import { formatEventDate, formatEventTime } from "@/utils/events/eventFormattingUtils";
import { EventActions, EventScore, EventTypeChip } from "./EventListParts";

export interface EventsTableDesktopProps {
  paginatedEvents: AstrologicalEvent[];
  selectedTab: string;
  currentUserId?: string;
  toggleBookmark: (eventId: string) => void;
  deleteEvent: (eventId: string) => void;
  handleRenameEvent: (eventId: string, currentTitle: string) => void;
  handleEventClick: (event: AstrologicalEvent) => void;
}

export function EventsTableDesktop({ paginatedEvents, selectedTab, currentUserId, toggleBookmark, deleteEvent, handleRenameEvent, handleEventClick }: EventsTableDesktopProps) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full text-start">
        <thead className="border-b border-border-table bg-background-secondary-default text-caption-1-semibold text-text-secondary">
          <tr>{["Event", "Date & time", "Type", "Score", "Actions"].map((heading) => <th key={heading} scope="col" className="px-5 py-3 text-start last:text-end">{heading}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border-table">
          {paginatedEvents.map((event) => (
            <tr key={event.id} className="cursor-pointer hover:bg-background-secondary-hover" onClick={() => handleEventClick(event)}>
              <td className="px-5 py-4">
                <div className="max-w-md">
                  <div className="flex flex-wrap items-center gap-2">
                    <LinkButton variant="secondary" className="min-w-0 max-w-full justify-start whitespace-normal text-start text-text-primary [&>span]:break-words" onClick={(e) => { e.stopPropagation(); handleEventClick(event); }}>{event.title}</LinkButton>
                    {event.isGenerated && event.userId !== currentUserId && <Chip color="blue" variant="caption" title="Shared optimal timing from community">Shared</Chip>}
                  </div>
                  {event.description && <p className="mt-1 line-clamp-2 text-body-2-regular text-text-secondary">{event.description}</p>}
                </div>
              </td>
              <td className="whitespace-nowrap px-5 py-4 text-body-2-medium text-text-primary">{formatEventDate(event.date)}{event.time && <div className="mt-1 text-caption-1-regular text-text-tertiary">{formatEventTime(event.time)}</div>}</td>
              <td className="px-5 py-4"><EventTypeChip event={event} /></td>
              <td className="px-5 py-4"><EventScore event={event} toggleBookmark={toggleBookmark} /></td>
              <td className="px-5 py-4"><EventActions event={event} selectedTab={selectedTab} toggleBookmark={toggleBookmark} deleteEvent={deleteEvent} handleRenameEvent={handleRenameEvent} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
