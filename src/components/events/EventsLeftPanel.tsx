/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import {
  RiArrowDownSLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiBookmarkLine,
  RiCalendarLine,
  RiEditLine,
  RiLoader4Line,
  RiSettings3Line,
  RiStarLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { TimingPriority } from "../../hooks/optimalTiming/types";
import NextBookmarkedEventCountdown from "./NextBookmarkedEventCountdown";
import type { AstrologicalEvent } from "../../types/events";
import Panel from "../ui/Panel";
import PanelHeader from "../ui/PanelHeader";
import FormInput from "../ui/FormInput";
import PriorityButton from "../ui/PriorityButton";
import { useSound } from "../../hooks/useSound";

interface LocationDisplay {
  source: "current" | "birth" | "fallback";
  shortName: string;
  name: string;
  coordinates: {
    lat: string;
    lon: string;
  };
  isUserSet: boolean;
}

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
  newEvent: {
    title: string;
    date: string;
    time: string;
    description: string;
  };
  setNewEvent: (event: any) => void;
  handleAddEvent: (e: React.FormEvent) => void;
  isAnalyzingEvent: boolean;
  selectedTab: string;
  viewMode: "calendar" | "list";
  setSelectedTab: (tab: "all" | "bookmarked" | "manual" | "generated") => void;
  setViewMode: (mode: "calendar" | "list") => void;
  locationDisplay: LocationDisplay;
  showLocationToast: () => void;
  events: AstrologicalEvent[];
  error: string | null;
  setError: (error: string | null) => void;
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
}

const SpinIcon = ({ className }: { className?: string }) => (
  <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />
);

const SECTION_LABEL = "mb-2 text-caption-1-medium uppercase tracking-wider text-text-tertiary";

export default function EventsLeftPanel({
  showTimingOptions,
  showAddForm,
  setShowTimingOptions,
  setShowAddForm,
  timingPriorities,
  selectedPriorities,
  togglePriority,
  isTimingGenerating,
  handleGenerateOptimalTiming,
  newEvent,
  setNewEvent,
  handleAddEvent,
  isAnalyzingEvent,
  selectedTab,
  viewMode,
  setSelectedTab,
  setViewMode,
  locationDisplay,
  showLocationToast,
  events,
  error,
  setError,
  currentDate,
  setCurrentDate,
}: EventsLeftPanelProps) {
  const { play: playHoverSound } = useSound("/sounds/hover.mp3", 0.3);
  const [isActionsViewsExpanded, setIsActionsViewsExpanded] = useState(false);
  const [isElectionalExpanded, setIsElectionalExpanded] = useState(false);

  const sound = (node: React.ReactNode, cls?: string) => (
    <div className={cls} onMouseEnter={playHoverSound}>
      {node}
    </div>
  );

  const submitEvent = (e: React.FormEvent) => {
    if (!newEvent.title.trim() || !newEvent.date) {
      e.preventDefault();
      return;
    }
    handleAddEvent(e);
  };

  const fillNow = () => {
    const now = new Date();
    const today = now.toISOString().split("T")[0];
    const nowTime = now.toTimeString().slice(0, 5);
    setNewEvent({ ...newEvent, date: today, time: nowTime });
  };

  const changeMonth = (delta: number) => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta));
  const locationEmoji = locationDisplay.source === "current" ? "\u{1F4CD}" : locationDisplay.source === "birth" ? "\u{1F3E0}" : "\u{1F3D9}\u{FE0F}";
  const bookmarkedActive = selectedTab === "bookmarked" && viewMode === "calendar";
  const manualActive = selectedTab === "manual" && viewMode === "calendar";

  return (
    <div className="space-y-6 xl:col-span-1">
      {showTimingOptions && (
        <Panel data-timing-options>
          <PanelHeader title="Generate Optimal Times" onClose={() => setShowTimingOptions(false)} />
          <div className="space-y-4">
            <p className="text-body-2-regular text-text-secondary">Select your priorities for timing analysis:</p>
            <div className="space-y-2">
              {timingPriorities.map((priority) => (
                <PriorityButton key={priority.id} priority={priority} isSelected={selectedPriorities.includes(priority.id)} onToggle={togglePriority} />
              ))}
            </div>
            <Button
              type="button"
              variant="primary"
              className="w-full"
              disabled={selectedPriorities.length === 0 || isTimingGenerating}
              leadingIcon={isTimingGenerating ? SpinIcon : undefined}
              onClick={handleGenerateOptimalTiming}
            >
              {isTimingGenerating ? "Generating..." : "Generate Recommendations"}
            </Button>
          </div>
        </Panel>
      )}

      {showAddForm && (
        <Panel>
          <PanelHeader title="Add Manual Electional" onClose={() => setShowAddForm(false)} />
          <form onSubmit={submitEvent} className="space-y-3">
            <FormInput label="Event Title" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} placeholder="Enter event title..." required />
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Date" type="date" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} required />
              <FormInput label="Time (Optional)" type="time" value={newEvent.time} onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })} />
            </div>
            <FormInput label="Description (Optional)" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} placeholder="Brief description..." />
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button type="button" variant="secondary" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button type="button" variant="secondary" onClick={fillNow}>
                Now
              </Button>
            </div>
            <Button type="submit" variant="primary" className="w-full" disabled={isAnalyzingEvent} leadingIcon={isAnalyzingEvent ? SpinIcon : undefined}>
              {isAnalyzingEvent ? "Analyzing..." : "Add Event"}
            </Button>
          </form>
        </Panel>
      )}

      {!showTimingOptions && !showAddForm && (
        <>
          <Panel>
            <div className="hidden sm:block">
              <h1 className="mb-2 text-title-1-semibold text-text-primary">Electional Astrology</h1>
            </div>
            <div className="flex items-center justify-between sm:hidden">
              <h1 className="text-title-3-semibold text-text-primary">Electional Astrology</h1>
              {sound(
                <Button type="button" variant="secondary" size="small" iconOnly leadingIcon={RiArrowDownSLine} aria-label="Toggle details" onClick={() => setIsElectionalExpanded(!isElectionalExpanded)} />
              )}
            </div>
            <div className={cx("sm:block", isElectionalExpanded ? "block pt-4" : "hidden")}>
              <div className="mb-4 flex items-center rounded-xl border border-border-button-default bg-background-primary-default p-1">
                {sound(<Button type="button" variant="ghost" iconOnly leadingIcon={RiArrowLeftSLine} aria-label="Previous month" onClick={() => changeMonth(-1)} />)}
                <span className="flex-1 px-4 py-2 text-center text-body-semibold text-text-primary">
                  {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </span>
                {sound(<Button type="button" variant="ghost" iconOnly leadingIcon={RiArrowRightSLine} aria-label="Next month" onClick={() => changeMonth(1)} />)}
              </div>
              <p className="mb-4 text-body-2-regular text-text-secondary">
                Plan your wedding, launch your business, schedule important meetings, or make major decisions when the stars are most favorable for success.
              </p>
              <div className="mb-4">
                <NextBookmarkedEventCountdown events={events} />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-body-regular">{locationEmoji}</span>
                    <span className="text-body-medium text-text-primary">{locationDisplay.shortName}</span>
                  </div>
                  {sound(<Button type="button" variant="ghost" size="small" iconOnly leadingIcon={RiSettings3Line} aria-label="Change location" title="Change location" onClick={showLocationToast} />)}
                </div>
                <p className="text-caption-1-regular text-text-tertiary">
                  Your location is required for precise astrological calculations. We use it to determine planetary house positions, local sunrise/sunset times, and celestial angles specific to your geographic coordinates. This ensures optimal timing recommendations are accurate for your exact location on Earth.
                </p>
              </div>
            </div>
          </Panel>

          <Panel>
            <div className="hidden sm:block">
              <PanelHeader title="Actions & Views" />
            </div>
            <div className="flex items-center justify-between sm:hidden">
              <h3 className="text-body-semibold text-text-primary">Actions & Views</h3>
              {sound(
                <Button type="button" variant="secondary" size="small" iconOnly leadingIcon={RiArrowDownSLine} aria-label="Toggle actions and views" onClick={() => setIsActionsViewsExpanded(!isActionsViewsExpanded)} />
              )}
            </div>
            <div className={cx("space-y-4 sm:block", isActionsViewsExpanded ? "block pt-4" : "hidden")}>
              <div>
                <p className={SECTION_LABEL}>Quick Actions</p>
                <div className="grid grid-cols-2 gap-2">
                  {sound(
                    <Button type="button" variant="secondary" className="w-full" leadingIcon={RiStarLine} disabled={isTimingGenerating} onClick={() => setShowTimingOptions(true)}>
                      Generate
                    </Button>
                  )}
                  {sound(
                    <Button type="button" variant="secondary" className="w-full" leadingIcon={RiCalendarLine} onClick={() => setShowAddForm(true)}>
                      Add Event
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <p className={SECTION_LABEL}>Calendar Views</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {sound(
                    <Button
                      type="button"
                      variant={bookmarkedActive ? "primary" : "secondary"}
                      className="w-full"
                      leadingIcon={RiBookmarkLine}
                      onClick={() => {
                        setSelectedTab("bookmarked");
                        setViewMode("calendar");
                      }}
                    >
                      Bookmarked
                    </Button>
                  )}
                  {sound(
                    <Button
                      type="button"
                      variant={manualActive ? "primary" : "secondary"}
                      className="w-full"
                      leadingIcon={RiEditLine}
                      onClick={() => {
                        setSelectedTab("manual");
                        setViewMode("calendar");
                      }}
                    >
                      Manual
                    </Button>
                  )}
                  {sound(
                    <Button
                      type="button"
                      variant={viewMode === "calendar" ? "primary" : "secondary"}
                      className="w-full"
                      leadingIcon={RiStarLine}
                      onClick={() => {
                        if (viewMode === "calendar") {
                          setViewMode("list");
                        } else {
                          setSelectedTab("generated");
                          setViewMode("calendar");
                        }
                      }}
                    >
                      {viewMode === "calendar" ? "Hide Calendar" : "Generated Events"}
                    </Button>,
                    "sm:col-span-2"
                  )}
                </div>
              </div>
            </div>
          </Panel>
        </>
      )}

      {error && (
        <div className="rounded-2xl border border-border-error-default bg-background-tertiary-error p-4" role="alert">
          <p className="text-body-2-regular text-text-error-primary">{error}</p>
          {sound(
            <Button type="button" variant="ghost" size="small" className="mt-2" onClick={() => setError(null)}>
              Dismiss
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
