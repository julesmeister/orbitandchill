/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { Chip } from "@/components/base/badges/chip";
import type { FilterCounts } from "./types/filterTypes";

interface FilterLegendProps extends FilterCounts { hideChallengingDates: boolean; showCombosOnly: boolean; }
export default function FilterLegend({ hideChallengingDates, challengingEventsCount, showCombosOnly, comboEventsCount }: FilterLegendProps) {
  return <div className="flex flex-wrap gap-2">{hideChallengingDates && challengingEventsCount > 0 && <Chip color="yellow" variant="caption">{challengingEventsCount} challenging date{challengingEventsCount !== 1 ? "s" : ""} hidden</Chip>}{showCombosOnly && comboEventsCount > 0 && <Chip color="purple" variant="caption">{comboEventsCount} combo event{comboEventsCount !== 1 ? "s" : ""} only</Chip>}</div>;
}
