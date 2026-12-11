"use client";

import React, { useMemo, useState } from "react";
import { addDays, differenceInCalendarDays } from "date-fns";
import { RiCalendarEventLine, RiMapPinLine, RiSparklingLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { Pagination } from "@/components/base/pagination/pagination";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Spinner } from "@/components/base/spinner/spinner";
import { cx } from "@/utils/cx";
import { RARITY_BADGES } from "@/utils/astrological/eventData";
import type { AstrologicalEvent } from "@/utils/astrologicalEventDetection";
import { useAstrologicalEvents } from "../hooks/useAstrologicalEvents";
import { useCountdownTimer } from "../hooks/useCountdownTimer";
import { useSharedLocation } from "../hooks/useSharedLocation";
import EventCard from "./events/EventCard";
import CalendarEventItem from "./events/CalendarEventItem";
import LocationRequestToast from "./reusable/LocationRequestToast";
import StatusToast from "./reusable/StatusToast";
import PlanetaryHours from "./PlanetaryHours";

type Tab = "upcoming" | "calendar" | "planetaryHours";
type Rarity = AstrologicalEvent["rarity"];

const RARITY_CHIP: Record<Rarity, ChipColor> = {
  common: "neutral",
  uncommon: "blue",
  rare: "purple",
  veryRare: "rose",
};

const RARITY_DOT: Record<Rarity, string> = {
  common: "bg-text-tertiary",
  uncommon: "bg-status-blue-text",
  rare: "bg-status-purple-text",
  veryRare: "bg-status-rose-text",
};

const PAGE_SIZE = 12;
const RIBBON_DAYS = 90;
const SPECTRUM = "conic-gradient(from 90deg, #ff91e9, #f2e356, #4ade80, #6bdbff, #d9c8ff, #ff91e9)";

function readableType(type: string): string {
  if (type === "planetarySigns") return "Planetary Signs";
  return type
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function matchesType(event: AstrologicalEvent, type: string | null): boolean {
  if (!type) return true;
  if (type === "planetarySigns") return event.type === "planetInSign" || event.type === "planetSignChange";
  return event.type === type;
}

function countdownLabel(value?: string): string {
  if (!value) return "";
  return value.includes("ago") || value === "Now" ? value : `in ${value}`;
}

function shortDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function dayKey(date: Date): string {
  return date.toISOString().split("T")[0];
}

export default function AstrologicalEvents() {
  const [activeTab, setActiveTab] = useState<Tab>("upcoming");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const {
    isLocationToastVisible,
    showLocationToast,
    hideLocationToast,
    requestLocationPermission,
    setLocation,
    locationDisplay,
  } = useSharedLocation();

  const [toast, setToast] = useState({
    title: "",
    message: "",
    status: "info" as "success" | "error" | "info" | "loading",
    isVisible: false,
  });

  const showToast = (title: string, message: string, status: "success" | "error" | "info" | "loading") => {
    setToast({ title, message, status, isVisible: true });
  };
  const hideToast = () => setToast((prev) => ({ ...prev, isVisible: false }));

  const handleLocationSetWithFeedback = (location: { name: string; coordinates: { lat: string; lon: string }; timezone?: string }) => {
    void setLocation(location);
    showToast("Location Updated", `Using ${location.name} for precise astronomical timing`, "success");
    hideLocationToast();
  };

  const locationCoordinates = locationDisplay?.coordinates
    ? {
        latitude: parseFloat(locationDisplay.coordinates.lat),
        longitude: parseFloat(locationDisplay.coordinates.lon),
      }
    : undefined;

  const {
    isLoading,
    isUpdating,
    error,
    refreshEvents,
    upcomingEvents,
    eventsByType,
    totalEventCount,
    mostCommonEventType,
    nextMajorEvent,
  } = useAstrologicalEvents({ location: locationCoordinates });

  const { countdowns } = useCountdownTimer(upcomingEvents, 60000);

  const filteredEvents = useMemo(
    () => upcomingEvents.filter((event) => matchesType(event, selectedType)),
    [upcomingEvents, selectedType]
  );

  const ongoingCount = useMemo(
    () => upcomingEvents.filter((event) => event.duration?.isOngoing).length,
    [upcomingEvents]
  );

  const ribbon = useMemo(() => {
    const today = new Date();
    const items = filteredEvents
      .map((event) => ({ event, days: differenceInCalendarDays(event.date, today) }))
      .filter((item) => item.days >= 0 && item.days <= RIBBON_DAYS)
      .sort((a, b) => a.days - b.days);
    const laneEnds: number[] = [];
    const placed = items.map((item) => {
      const pct = (item.days / RIBBON_DAYS) * 100;
      let lane = laneEnds.findIndex((end) => end < pct - 2.2);
      if (lane === -1) {
        if (laneEnds.length < 4) {
          lane = laneEnds.length;
          laneEnds.push(pct);
        } else {
          lane = 3;
          laneEnds[3] = pct;
        }
      } else {
        laneEnds[lane] = pct;
      }
      return { ...item, pct, lane };
    });
    const ticks = [0, 30, 60, 90].map((d) => ({
      pct: (d / RIBBON_DAYS) * 100,
      label: d === 0 ? "Today" : shortDate(addDays(today, d)),
    }));
    return { placed, ticks };
  }, [filteredEvents]);

  const totalPages = Math.ceil(filteredEvents.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const spotlight = nextMajorEvent;
  const typeKeys = Object.keys(eventsByType);

  const calendarDays = useMemo(() => {
    const todayKey = dayKey(new Date());
    return Array.from({ length: 30 }, (_, i) => {
      const date = addDays(new Date(), i);
      const target = dayKey(date);
      const dayEvents = filteredEvents.filter((event) => {
        if (dayKey(event.date) === target) return true;
        if (event.duration?.isOngoing && event.startDate && event.endDate) {
          const start = dayKey(event.startDate);
          const end = dayKey(event.endDate);
          if (target === todayKey && target >= start && target <= end) return true;
          if (target === end) return true;
        }
        return false;
      });
      return { i, date, dayEvents };
    }).filter((day) => day.dayEvents.length > 0);
  }, [filteredEvents]);

  return (
    <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] px-[5%] py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1560px] flex-col gap-8">
        {/* Header + spotlight */}
        <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="flex flex-col justify-center gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-status-purple-background px-3 py-1 text-caption-1-semibold text-status-purple-text">
              <RiSparklingLine aria-hidden className="size-4" />
              LIVE SKY TRACKER
            </span>
            <h2 className="text-title-1-semibold text-text-primary lg:text-[2.5rem] lg:leading-[1.08] lg:tracking-tight">
              Celestial Events
            </h2>
            <p className="max-w-xl text-body-regular text-text-secondary">
              Eclipses, retrogrades and rare alignments for the next 90 days, calculated for where you are.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-body-2-regular text-text-secondary">
              <RiMapPinLine className="size-4 text-foreground-icon-tertiary" aria-hidden />
              <span>
                Times for <strong className="text-text-primary">{locationDisplay.shortName}</strong>
                {locationDisplay.isFallback ? " (default)" : ""}
              </span>
              <Button variant="ghost" size="small" onClick={showLocationToast}>
                {locationDisplay.isFallback ? "Set your location" : "Change"}
              </Button>
            </div>
          </div>

          <div
            id="celestial-spotlight"
            className="relative overflow-hidden rounded-3xl p-6 text-white sm:p-7"
            style={{ background: "#121116" }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full opacity-35"
              style={{ background: SPECTRUM, filter: "blur(40px)" }}
            />
            <div className="relative flex h-full flex-col gap-5">
              <span className="text-caption-1-semibold uppercase tracking-widest text-white/55">Next up</span>
              {isLoading ? (
                <div className="flex items-center gap-3 text-body-regular text-white/75">
                  <Spinner size="sm" aria-hidden className="text-white" />
                  Scanning the next 90 days...
                </div>
              ) : spotlight ? (
                <>
                  <div className="flex items-center gap-4">
                    <span className="shrink-0 rounded-full p-[2px]" style={{ background: SPECTRUM }}>
                      <span
                        className="flex size-14 items-center justify-center rounded-full text-title-2-medium"
                        style={{ background: "#121116" }}
                        aria-hidden
                      >
                        {spotlight.emoji}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="break-words text-title-3-semibold">{spotlight.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-body-2-regular text-white/65">
                        <RiCalendarEventLine aria-hidden className="size-4" />
                        {shortDate(spotlight.date)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-caption-1-medium text-white/55">Countdown</p>
                      <p className="text-[2.25rem] font-semibold leading-none tabular-nums">
                        {countdownLabel(countdowns[spotlight.id]) || "Soon"}
                      </p>
                    </div>
                    <Chip variant="caption" color={RARITY_CHIP[spotlight.rarity]}>
                      {RARITY_BADGES[spotlight.rarity].text}
                    </Chip>
                  </div>
                </>
              ) : (
                <p className="text-body-regular text-white/75">Quiet skies ahead. No major events in the next 90 days.</p>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        {!isLoading && !error && (
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { tone: "#6bdbff", label: "Events in the next 90 days", value: String(totalEventCount) },
              { tone: "#4ade80", label: "Happening now", value: String(ongoingCount) },
              {
                tone: "#ff91e9",
                label: "Most common type",
                value: mostCommonEventType ? readableType(mostCommonEventType) : "Stable period",
              },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
                <span className="mb-3 block h-1 w-8 rounded-full" style={{ background: stat.tone }} aria-hidden />
                <p className="text-title-3-semibold text-text-primary">{stat.value}</p>
                <p className="text-body-2-regular text-text-secondary">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* 90-day ribbon */}
        {!isLoading && ribbon.placed.length > 0 && activeTab !== "planetaryHours" && (
          <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-headline-semibold text-text-primary">Next 90 days</h3>
              <div className="flex flex-wrap items-center gap-3 text-caption-1-medium text-text-secondary">
                {(Object.keys(RARITY_DOT) as Rarity[]).map((rarity) => (
                  <span key={rarity} className="inline-flex items-center gap-1.5">
                    <span className={cx("size-2 rounded-full", RARITY_DOT[rarity])} aria-hidden />
                    {RARITY_BADGES[rarity].text}
                  </span>
                ))}
              </div>
            </div>
            <p className="sr-only">
              {ribbon.placed.length} events on the 90-day timeline. Use the list below for details.
            </p>
            <div className="relative h-16" aria-hidden>
              <div className="absolute inset-x-0 bottom-5 h-px bg-separator-border" />
              {ribbon.ticks.map((tick) => (
                <span
                  key={tick.label}
                  className="absolute bottom-0 -translate-x-1/2 text-caption-1-regular text-text-tertiary first:translate-x-0 last:-translate-x-full"
                  style={{ left: `${tick.pct}%` }}
                >
                  {tick.label}
                </span>
              ))}
              {ribbon.placed.map((item) => (
                <span
                  key={item.event.id}
                  title={`${item.event.name} - ${shortDate(item.event.date)}`}
                  className={cx(
                    "absolute size-2.5 -translate-x-1/2 rounded-full ring-2 ring-background-primary-default",
                    RARITY_DOT[item.event.rarity]
                  )}
                  style={{ left: `${item.pct}%`, bottom: `${20 + item.lane * 10 - 4}px` }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col gap-4">
          <div className="overflow-x-auto">
            <SegmentedControl
              aria-label="Astrological events views"
              selectedKeys={[activeTab]}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0];
                if (selected === "upcoming" || selected === "calendar" || selected === "planetaryHours") setActiveTab(selected);
              }}
            >
              <SegmentedControlItem id="upcoming">Upcoming</SegmentedControlItem>
              <SegmentedControlItem id="calendar">Calendar</SegmentedControlItem>
              <SegmentedControlItem id="planetaryHours">Planetary Hours</SegmentedControlItem>
            </SegmentedControl>
          </div>

          {!isLoading && activeTab !== "planetaryHours" && typeKeys.length > 0 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by event type">
              {[null, ...typeKeys].map((type) => {
                const active = selectedType === type;
                const count = type ? eventsByType[type]?.length || 0 : null;
                return (
                  <button
                    key={type ?? "all"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedType(type);
                      setPage(1);
                    }}
                    className={cx(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-body-2-medium transition-colors duration-150",
                      "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      active
                        ? "border-transparent bg-text-primary text-background-primary-default"
                        : "border-border-button-default bg-background-primary-default text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {type ? readableType(type) : "All types"}
                    {count !== null && (
                      <span className={cx("rounded-full px-1.5 text-caption-1-semibold", active ? "bg-white/20" : "bg-background-secondary-default")}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-error-default bg-background-tertiary-error p-4">
            <p className="text-body-regular text-text-error-primary">{error}</p>
            <Button variant="secondary" size="small" onClick={refreshEvents}>Try again</Button>
          </div>
        )}

        {isUpdating && !isLoading && activeTab !== "planetaryHours" && (
          <div role="status" className="flex items-center gap-2 text-body-2-regular text-text-secondary">
            <Spinner size="sm" aria-hidden />
            More events are being calculated.
          </div>
        )}

        {/* Content */}
        <div className="min-h-[400px]">
          {isLoading && activeTab !== "planetaryHours" && (
            <div className="py-20 text-center">
              <div className="mb-4 flex justify-center">
                <Spinner aria-label="Calculating events" />
              </div>
              <h3 className="mb-2 text-title-3-semibold text-text-primary">Calculating Events</h3>
              <p className="text-body-regular text-text-secondary">
                Scanning 90 days of astronomical data for rare celestial phenomena...
              </p>
            </div>
          )}

          {!isLoading && (!error || upcomingEvents.length > 0) && activeTab === "upcoming" && (
            filteredEvents.length > 0 ? (
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filteredEvents.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((event) => (
                    <EventCard key={event.id} event={event} showCountdown countdown={countdowns[event.id]} />
                  ))}
                </div>
                <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} aria-label="Upcoming events pages" />
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-body-regular text-text-tertiary">
                  {isUpdating
                    ? "Looking for upcoming events..."
                    : selectedType
                      ? `No ${readableType(selectedType)} events detected in the next 90 days.`
                      : "No rare astronomical events detected in the next 90 days."}
                </p>
                <p className="mt-2 text-body-2-regular text-text-tertiary">
                  {isUpdating ? "More events are still being calculated." : "This indicates a relatively stable cosmic period."}
                </p>
              </div>
            )
          )}

          {!isLoading && (!error || upcomingEvents.length > 0) && activeTab === "calendar" && (
            <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-8">
              <h3 className="mb-6 flex items-center gap-2 text-title-3-semibold text-text-primary">
                <RiTimeLine aria-hidden className="size-5 text-foreground-icon-secondary" />
                Next 30 days
              </h3>
              {calendarDays.length > 0 ? (
                <ol className="relative flex flex-col gap-6 before:absolute before:inset-y-2 before:start-[7px] before:w-px before:bg-separator-border">
                  {calendarDays.map(({ i, date, dayEvents }) => (
                    <li key={i} className="relative ps-8">
                      <span
                        aria-hidden
                        className={cx(
                          "absolute start-0 top-1 size-[15px] rounded-full border-2 border-background-primary-default",
                          i === 0 ? "bg-accent-500" : "bg-border-button-hover"
                        )}
                      />
                      <p className="mb-3 flex flex-wrap items-baseline gap-2">
                        <span className="text-body-semibold text-text-primary">
                          {i === 0 ? "Today" : date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                        </span>
                        <span className="text-body-2-regular text-text-tertiary">
                          {date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })}
                        </span>
                      </p>
                      <div className="grid gap-2 lg:grid-cols-2">
                        {dayEvents.map((event) => (
                          <CalendarEventItem key={event.id} event={event} />
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-body-regular text-text-tertiary">
                    {isUpdating
                      ? "Looking for events in the next 30 days..."
                      : selectedType
                        ? `No ${readableType(selectedType)} events detected in the next 30 days.`
                        : "No astronomical events detected in the next 30 days."}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "planetaryHours" && <PlanetaryHours location={locationDisplay} />}
        </div>

        <LocationRequestToast
          isVisible={isLocationToastVisible}
          onHide={hideLocationToast}
          onLocationSet={handleLocationSetWithFeedback}
          onRequestPermission={async () => {
            try {
              await requestLocationPermission();
              showToast("Location Detected", "Using your current location for precise astronomical timing", "success");
            } catch {
              showToast("Location Error", "Unable to get your current location. Please search for your city instead.", "error");
            }
          }}
        />

        <StatusToast
          title={toast.title}
          message={toast.message}
          status={toast.status}
          isVisible={toast.isVisible}
          onHide={hideToast}
          duration={toast.status === "success" ? 3000 : toast.status === "error" ? 5000 : 0}
        />
      </div>
    </section>
  );
}