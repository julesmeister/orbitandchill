/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiBookmarkLine, RiCalendarLine, RiCloseLine, RiEditLine, RiLoader4Line, RiMapPinLine, RiSettings3Line, RiSparklingLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import AddEventForm from "@/components/events/AddEventForm";
import NextBookmarkedEventCountdown from "@/components/events/NextBookmarkedEventCountdown";
import PriorityButton from "@/components/ui/PriorityButton";
import { useSound } from "@/hooks/useSound";
import type { TimingPriority } from "@/hooks/optimalTiming/types";
import type { NewEvent } from "@/hooks/useEventForm";
import type { AstrologicalEvent } from "@/types/events";
import { cx } from "@/utils/cx";

interface EventsLeftPanelProps {
  showTimingOptions: boolean;
  showAddForm: boolean;
  setShowTimingOptions: (show: boolean) => void;
  setShowAddForm: (show: boolean) => void;
  timingPriorities: TimingPriority[];
  selectedPriorities: string[];
  togglePriority: (id: string) => void;
  isTimingGenerating: boolean;
  handleGenerateOptimalTiming: () => void;
  newEvent: NewEvent;
  setNewEvent: (event: NewEvent) => void;
  handleAddEvent: (e: React.FormEvent) => void;
  isAnalyzingEvent: boolean;
  selectedTab: string;
  viewMode: "calendar" | "list";
  setSelectedTab: (tab: "all" | "bookmarked" | "manual" | "generated") => void;
  setViewMode: (mode: "calendar" | "list") => void;
  locationDisplay: { source: "current" | "birth" | "fallback"; shortName: string; name: string; coordinates: { lat: string; lon: string }; isUserSet: boolean };
  showLocationToast: () => void;
  events: AstrologicalEvent[];
  error: string | null;
  setError: (error: string | null) => void;
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
}

const SpinIcon = ({ className }: { className?: string }) => <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />;
const panel = "rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs";
const inactiveView = "bg-transparent text-text-primary hover:bg-background-secondary-hover active:bg-background-tertiary-default";

export default function EventsLeftPanel({
  showTimingOptions, showAddForm, setShowTimingOptions, setShowAddForm, timingPriorities, selectedPriorities,
  togglePriority, isTimingGenerating, handleGenerateOptimalTiming, newEvent, setNewEvent, handleAddEvent,
  isAnalyzingEvent, selectedTab, viewMode, setSelectedTab, setViewMode, locationDisplay, showLocationToast,
  events, error, setError, currentDate, setCurrentDate,
}: EventsLeftPanelProps) {
  const { play: playHoverSound } = useSound("/sounds/hover.mp3", 0.3);
  const sound = (node: React.ReactNode, className?: string) => <div className={className} onMouseEnter={playHoverSound}>{node}</div>;
  const changeMonth = (delta: number) => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta));
  const fillNow = () => {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    setNewEvent({ ...newEvent, date, time: now.toTimeString().slice(0, 5) });
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:col-span-1 xl:grid-cols-1">
      {showTimingOptions ? (
        <section className={cx(panel, "md:col-span-2 xl:col-span-1")} data-timing-options>
          <div className="flex items-start justify-between gap-3">
            <div><h1 className="text-title-3-semibold text-text-primary">Generate optimal times</h1><p className="mt-1 text-body-2-regular text-text-secondary">Choose what matters most for your timing.</p></div>
            <Button variant="ghost" size="small" iconOnly leadingIcon={RiCloseLine} aria-label="Close timing options" onClick={() => setShowTimingOptions(false)} />
          </div>
          <div className="mt-5 flex flex-col gap-2">
            {timingPriorities.map((priority) => <PriorityButton key={priority.id} priority={priority} isSelected={selectedPriorities.includes(priority.id)} onToggle={togglePriority} />)}
          </div>
          <Button className="mt-4 w-full" disabled={selectedPriorities.length === 0 || isTimingGenerating} leadingIcon={isTimingGenerating ? SpinIcon : RiSparklingLine} onClick={handleGenerateOptimalTiming}>{isTimingGenerating ? "Generating..." : "Generate recommendations"}</Button>
        </section>
      ) : showAddForm ? (
        <div className="min-w-0 md:col-span-2 xl:col-span-1">
          <AddEventForm newEvent={newEvent} setNewEvent={setNewEvent} onSubmit={handleAddEvent} onClose={() => setShowAddForm(false)} isAnalyzing={isAnalyzingEvent} onFillNow={fillNow} />
        </div>
      ) : (
        <>
          <section className={panel}>
            <p className="text-caption-1-semibold text-text-tertiary">PLAN WITH THE SKY</p>
            <h1 className="mt-2 text-title-1-semibold text-text-primary">Electional astrology</h1>
            <p className="mt-2 text-body-2-regular text-text-secondary">Find thoughtful timing for launches, meetings, and meaningful moments.</p>
            <div className="mt-5 flex items-center rounded-xl border border-border-button-default p-1">
              {sound(<Button variant="ghost" iconOnly leadingIcon={RiArrowLeftSLine} aria-label="Previous month" onClick={() => changeMonth(-1)} />)}
              <span className="flex-1 px-2 text-center text-body-semibold text-text-primary">{currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
              {sound(<Button variant="ghost" iconOnly leadingIcon={RiArrowRightSLine} aria-label="Next month" onClick={() => changeMonth(1)} />)}
            </div>
            <div className="mt-4"><NextBookmarkedEventCountdown events={events} /></div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-separator-border pt-4">
              <div className="flex min-w-0 items-center gap-2"><RiMapPinLine aria-hidden="true" className="size-4 shrink-0 text-foreground-icon-secondary" /><span className="truncate text-body-medium text-text-primary" title={locationDisplay.name}>{locationDisplay.shortName}</span></div>
              {sound(<Button variant="ghost" size="small" iconOnly leadingIcon={RiSettings3Line} aria-label="Change location" title="Change location" onClick={showLocationToast} />)}
            </div>
            <p className="mt-2 text-caption-1-regular text-text-tertiary">Location is used for local planetary positions and timing calculations.</p>
          </section>
          <section className={panel}>
            <h2 className="text-headline-semibold text-text-primary">Actions &amp; views</h2>
            <p className="mt-1 text-body-2-regular text-text-secondary">Create a timing or explore your calendar.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {sound(<Button className="w-full" leadingIcon={RiSparklingLine} disabled={isTimingGenerating} onClick={() => setShowTimingOptions(true)}>Generate</Button>)}
              {sound(<Button variant="secondary" className="w-full" leadingIcon={RiCalendarLine} onClick={() => setShowAddForm(true)}>Add event</Button>)}
            </div>
            <div className="mt-5 flex flex-col gap-2 border-t border-separator-border pt-4">
              <p className="text-caption-1-semibold text-text-tertiary">CALENDAR VIEWS</p>
              {sound(<Button variant={selectedTab === "bookmarked" && viewMode === "calendar" ? "secondary" : "ghost"} className={cx("w-full justify-start", !(selectedTab === "bookmarked" && viewMode === "calendar") && inactiveView)} aria-pressed={selectedTab === "bookmarked" && viewMode === "calendar"} leadingIcon={RiBookmarkLine} onClick={() => { setSelectedTab("bookmarked"); setViewMode("calendar"); }}>Bookmarked</Button>)}
              {sound(<Button variant={selectedTab === "manual" && viewMode === "calendar" ? "secondary" : "ghost"} className={cx("w-full justify-start", !(selectedTab === "manual" && viewMode === "calendar") && inactiveView)} aria-pressed={selectedTab === "manual" && viewMode === "calendar"} leadingIcon={RiEditLine} onClick={() => { setSelectedTab("manual"); setViewMode("calendar"); }}>Manual events</Button>)}
              {sound(<Button variant={viewMode === "calendar" ? "secondary" : "ghost"} className={cx("w-full justify-start", viewMode !== "calendar" && inactiveView)} leadingIcon={RiCalendarLine} onClick={() => { if (viewMode === "calendar") setViewMode("list"); else { setSelectedTab("generated"); setViewMode("calendar"); } }}>{viewMode === "calendar" ? "Return to list" : "Generated calendar"}</Button>)}
            </div>
          </section>
        </>
      )}
      {error && <div className="rounded-3xl border border-border-error-default bg-background-tertiary-error p-4 md:col-span-2 xl:col-span-1" role="alert"><p className="text-body-2-regular text-text-error-primary">{error}</p><Button variant="ghost" size="small" className="mt-2" onClick={() => setError(null)}>Dismiss</Button></div>}
    </div>
  );
}
