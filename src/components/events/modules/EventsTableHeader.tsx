/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { cx } from "@/utils/cx";

export interface EventsTableHeaderProps {
  selectedTab: string;
  selectedType: string;
  hideChallengingDates: boolean;
  showCombosOnly: boolean;
  setSelectedType: (type: "all" | "benefic" | "challenging" | "neutral") => void;
}

const types = [
  { id: "all", label: "All types" },
  { id: "benefic", label: "Favorable" },
  { id: "challenging", label: "Challenging" },
  { id: "neutral", label: "Neutral" },
] as const;

export function EventsTableHeader({ selectedTab, selectedType, hideChallengingDates, showCombosOnly, setSelectedType }: EventsTableHeaderProps) {
  const title = selectedTab === "bookmarked" ? "Bookmarked events" : selectedTab === "manual" ? "Manual events" : selectedTab === "generated" ? "Generated events" : "Events overview";
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-separator-border p-4 sm:px-6 sm:py-5">
      <div>
        <h2 className="text-title-3-semibold text-text-primary">{title}</h2>
        <p className="mt-1 text-body-2-regular text-text-secondary">Explore your timings and saved events.</p>
        {(hideChallengingDates || showCombosOnly) && (
          <div className="mt-2 flex flex-wrap gap-2">
            {hideChallengingDates && <Chip color="yellow" variant="caption">Challenging hidden</Chip>}
            {showCombosOnly && <Chip color="purple" variant="caption">Combos only</Chip>}
          </div>
        )}
      </div>
      <div aria-label="Event type" className="flex flex-wrap gap-1">
        {types.map(({ id, label }) => <Button key={id} variant={selectedType === id ? "primary" : "ghost"} size="small" aria-pressed={selectedType === id} className={cx(selectedType !== id && "bg-transparent text-text-primary hover:bg-background-secondary-hover active:bg-background-tertiary-default")} onClick={() => setSelectedType(id)}>{label}</Button>)}
      </div>
    </div>
  );
}
