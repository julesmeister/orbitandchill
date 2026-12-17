/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { Select, SelectItem } from "@/components/base/select/select";
import { cx } from "@/utils/cx";
import type { AstrologicalEvent } from "@/types/events";
import { getTabCount } from "@/utils/events/eventFormattingUtils";

export interface EventsTableTabsProps {
  selectedTab: string;
  events: AstrologicalEvent[];
  itemsPerPage: number;
  itemsPerPageOptions: Array<{ value: string; label: string }>;
  setSelectedTab: (tab: "all" | "bookmarked" | "manual" | "generated") => void;
  handleItemsPerPageChange: (newItemsPerPage: number) => void;
}

const tabs = [
  { id: "all", label: "All events" },
  { id: "generated", label: "Generated" },
  { id: "bookmarked", label: "Bookmarked" },
  { id: "manual", label: "Manual" },
] as const;

export function EventsTableTabs({ selectedTab, events, itemsPerPage, itemsPerPageOptions, setSelectedTab, handleItemsPerPageChange }: EventsTableTabsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-separator-border p-4 sm:px-6">
      <nav aria-label="Event collections" className="flex flex-wrap gap-1">
        {tabs.map(({ id, label }) => (
          <Button key={id} variant={selectedTab === id ? "secondary" : "ghost"} size="small" aria-pressed={selectedTab === id} className={cx(selectedTab !== id && "bg-transparent text-text-primary hover:bg-background-secondary-hover active:bg-background-tertiary-default")} onClick={() => setSelectedTab(id)}>
            <span className="flex items-center gap-2">{label}<Counter color={selectedTab === id ? "primary" : "neutral"}>{id === "all" ? events.length : getTabCount(events, id)}</Counter></span>
          </Button>
        ))}
      </nav>
      <div className="flex max-w-full items-center gap-2 text-body-2-regular text-text-secondary">
        <span>Per page</span>
        <Select
          aria-label="Events per page"
          size="sm"
          className="w-24 max-w-full"
          selectedKey={String(itemsPerPage)}
          onSelectionChange={(key) => {
            if (key !== null) handleItemsPerPageChange(Number(key));
          }}
        >
          {itemsPerPageOptions.map((option) => <SelectItem key={option.value} id={option.value}>{option.label}</SelectItem>)}
        </Select>
      </div>
    </div>
  );
}
