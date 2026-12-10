/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { Chip } from "@/components/base/badges/chip";

interface CalendarLegendProps { hideChallengingDates: boolean; challengingEventsCount: number; showCombosOnly: boolean; comboEventsCount: number; }
export default function CalendarLegend({ hideChallengingDates, challengingEventsCount, showCombosOnly, comboEventsCount }: CalendarLegendProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-separator-border p-5 text-body-2-regular text-text-secondary">
      <span>Legend</span>
      <Chip color="lime" variant="caption">Favorable election (8+)</Chip>
      <Chip color="blue" variant="caption">Daily aspects</Chip>
      <Chip color="soft" variant="caption">Events</Chip>
      {hideChallengingDates && challengingEventsCount > 0 && <Chip color="yellow" variant="caption">{challengingEventsCount} challenging hidden</Chip>}
      {showCombosOnly && comboEventsCount > 0 && <Chip color="purple" variant="caption">{comboEventsCount} combos only</Chip>}
    </div>
  );
}
