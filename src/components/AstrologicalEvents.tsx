"use client";

import React, { useMemo, useState } from "react";
import { addDays, differenceInCalendarDays, format, getDay, startOfDay } from "date-fns";
import {
  RiArrowRightSLine,
  RiCalendarEventLine,
  RiMapPinLine,
  RiPulseLine,
  RiSparklingLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Spinner } from "@/components/base/spinner/spinner";
import { cx } from "@/utils/cx";
import { RARITY_BADGES } from "@/utils/astrological/eventData";
import type { AstrologicalEvent } from "@/utils/astrologicalEventDetection";
import { useAstrologicalEvents } from "../hooks/useAstrologicalEvents";
import { useCountdownTimer } from "../hooks/useCountdownTimer";
import { useSharedLocation } from "../hooks/useSharedLocation";
import EventModal from "./events/EventModal";
import LocationRequestToast from "./reusable/LocationRequestToast";
import StatusToast from "./reusable/StatusToast";
import PlanetaryHours from "./PlanetaryHours";

type Tab = "upcoming" | "planetaryHours";
type Rarity = AstrologicalEvent["rarity"];

const RARITY_CHIP: Record<Rarity, ChipColor> = {
  common: "neutral",
  uncommon: "blue",
  rare: "purple",
  veryRare: "rose",
};

const RARITY_TONE: Record<Rarity, { fill: string; soft: string }> = {
  common: { fill: "#a3a3a3", soft: "var(--color-background-tertiary-default)" },
  uncommon: { fill: "#38bdf8", soft: "var(--color-brand-sky)" },
  rare: { fill: "#a78bfa", soft: "var(--color-brand-lavender)" },
  veryRare: { fill: "#ff5fd2", soft: "var(--color-brand-pink)" },
};

const RARITY_RANK: Record<Rarity, number> = { common: 0, uncommon: 1, rare: 2, veryRare: 3 };
const RARITIES: Rarity[] = ["common", "uncommon", "rare", "veryRare"];
const SKY_DAYS = 90;
const PAGE = 12;
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const SPECTRUM = "conic-gradient(from 90deg, #ff91e9, #f2e356, #4ade80, #6bdbff, #d9c8ff, #ff91e9)";

const GROUPS = [
  { id: "now", label: "Happening now" },
  { id: "week", label: "This week" },
  { id: "month", label: "Next 30 days" },
  { id: "later", label: "Later" },
  { id: "past", label: "Earlier this year" },
] as const;
type GroupId = (typeof GROUPS)[number]["id"];

interface SkyDay {
  key: string;
  date: Date;
  events: AstrologicalEvent[];
  top: Rarity | null;
  isToday: boolean;
}

interface SkyMonth {
  key: string;
  label: string;
  lead: number;
  days: SkyDay[];
}

function readableType(type: string): string {
  if (type === "planetarySigns") return "Planetary Signs";
  return type.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()).trim();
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

function displayDate(event: AstrologicalEvent): Date {
  return (event.type === "planetInSign" || event.type === "retrograde") && event.startDate ? event.startDate : event.date;
}

function groupOf(event: AstrologicalEvent, today: Date): GroupId {
  if (event.duration?.isOngoing) return "now";
  const days = differenceInCalendarDays(event.date, today);
  if (days < 0) return "past";
  if (days <= 7) return "week";
  if (days <= 30) return "month";
  return "later";
}

function EventRow({ event, countdown, onOpen }: { event: AstrologicalEvent; countdown?: string; onOpen: (e: AstrologicalEvent) => void }) {
  const date = displayDate(event);
  const showTimer = countdown && event.type !== "planetInSign";
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(event)}
        className="group flex w-full items-center gap-4 px-4 py-3 text-start outline-none transition-colors hover:bg-background-primary-hover focus-visible:bg-background-primary-hover"
      >
        <span
          className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl"
          style={{ background: RARITY_TONE[event.rarity].soft }}
        >
          <span className="text-[10px] font-semibold uppercase leading-none tracking-wide text-text-secondary">{format(date, "MMM")}</span>
          <span className="text-title-3-semibold leading-tight text-text-primary">{format(date, "d")}</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-2">
            <span aria-hidden>{event.emoji}</span>
            <span className="truncate text-body-semibold text-text-primary">{event.name}</span>
          </p>
          <p className="mt-0.5 line-clamp-1 text-body-2-regular text-text-secondary">{event.description}</p>
        </div>
        <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
          <Chip variant="caption" color={RARITY_CHIP[event.rarity]}>{RARITY_BADGES[event.rarity].text}</Chip>
          {showTimer && <span className="text-caption-1-medium tabular-nums text-text-tertiary">{countdownLabel(countdown)}</span>}
        </div>
        <RiArrowRightSLine aria-hidden className="size-5 shrink-0 text-foreground-icon-tertiary transition-transform group-hover:translate-x-0.5" />
      </button>
    </li>
  );
}

export default function AstrologicalEvents() {
  const [activeTab, setActiveTab] = useState<Tab>("upcoming");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE);
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [openEvent, setOpenEvent] = useState<AstrologicalEvent | null>(null);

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
  const showToast = (title: string, message: string, status: "success" | "error" | "info" | "loading") =>
    setToast({ title, message, status, isVisible: true });
  const hideToast = () => setToast((prev) => ({ ...prev, isVisible: false }));

  const handleLocationSetWithFeedback = (location: { name: string; coordinates: { lat: string; lon: string }; timezone?: string }) => {
    void setLocation(location);
    showToast("Location Updated", `Using ${location.name} for precise astronomical timing`, "success");
    hideLocationToast();
  };

  const locationCoordinates = locationDisplay?.coordinates
    ? { latitude: parseFloat(locationDisplay.coordinates.lat), longitude: parseFloat(locationDisplay.coordinates.lon) }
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

  const ongoingCount = useMemo(() => upcomingEvents.filter((event) => event.duration?.isOngoing).length, [upcomingEvents]);

  const sky = useMemo(() => {
    const start = startOfDay(new Date());
    const byDay = new Map<string, AstrologicalEvent[]>();
    for (const event of filteredEvents) {
      let offset = differenceInCalendarDays(event.date, start);
      if (offset < 0 && event.duration?.isOngoing) offset = 0;
      if (offset < 0 || offset >= SKY_DAYS) continue;
      const key = format(addDays(start, offset), "yyyy-MM-dd");
      const list = byDay.get(key) ?? [];
      list.push(event);
      byDay.set(key, list);
    }
    const months: SkyMonth[] = [];
    let firstKey: string | null = null;
    for (let i = 0; i < SKY_DAYS; i++) {
      const date = addDays(start, i);
      const monthKey = format(date, "yyyy-MM");
      let month = months[months.length - 1];
      if (!month || month.key !== monthKey) {
        month = { key: monthKey, label: format(date, "MMMM"), lead: getDay(date), days: [] };
        months.push(month);
      }
      const key = format(date, "yyyy-MM-dd");
      const events = byDay.get(key) ?? [];
      let top: Rarity | null = null;
      for (const event of events) {
        if (top === null || RARITY_RANK[event.rarity] > RARITY_RANK[top]) top = event.rarity;
      }
      if (events.length > 0 && firstKey === null) firstKey = key;
      month.days.push({ key, date, events, top, isToday: i === 0 });
    }
    return { months, firstKey };
  }, [filteredEvents]);

  const activeDay = useMemo(() => {
    const all = sky.months.flatMap((m) => m.days);
    const picked = pickedDay ? all.find((d) => d.key === pickedDay && d.events.length > 0) : undefined;
    return picked ?? all.find((d) => d.key === sky.firstKey) ?? null;
  }, [sky, pickedDay]);

  const grouped = useMemo(() => {
    const today = startOfDay(new Date());
    const buckets = new Map<GroupId, AstrologicalEvent[]>();
    for (const event of filteredEvents.slice(0, visible)) {
      const id = groupOf(event, today);
      const list = buckets.get(id) ?? [];
      list.push(event);
      buckets.set(id, list);
    }
    return GROUPS.filter((g) => buckets.has(g.id)).map((g) => ({ ...g, items: buckets.get(g.id)! }));
  }, [filteredEvents, visible]);

  const typeKeys = Object.keys(eventsByType);
  const spotlight = nextMajorEvent;

  const selectType = (type: string | null) => {
    setSelectedType(type);
    setVisible(PAGE);
    setPickedDay(null);
  };

  return (
    <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] px-[5%] py-16 lg:py-20">
      <div className="mx-auto flex max-w-[1560px] flex-col gap-8">
        {/* Header + Next up */}
        <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="flex flex-col justify-center gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-caption-1-semibold text-text-primary" style={{ background: "var(--color-brand-lavender)" }}>
              <RiSparklingLine aria-hidden className="size-4" />
              LIVE SKY TRACKER
            </span>
            <h2 className="text-title-1-semibold text-text-primary lg:text-[2.5rem] lg:leading-[1.08] lg:tracking-tight">Celestial Events</h2>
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

          <div id="celestial-spotlight" className="relative overflow-hidden rounded-3xl p-6 text-white sm:p-7" style={{ background: "#121116" }}>
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full opacity-35" style={{ background: SPECTRUM, filter: "blur(40px)" }} />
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
                      <span className="flex size-14 items-center justify-center rounded-full text-title-2-medium" style={{ background: "#121116" }} aria-hidden>
                        {spotlight.emoji}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="break-words text-title-3-semibold">{spotlight.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-body-2-regular text-white/65">
                        <RiCalendarEventLine aria-hidden className="size-4" />
                        {format(spotlight.date, "MMM d")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-caption-1-medium text-white/55">Countdown</p>
                      <p className="text-[2.25rem] font-semibold leading-none tabular-nums">{countdownLabel(countdowns[spotlight.id]) || "Soon"}</p>
                    </div>
                    <Chip variant="caption" color={RARITY_CHIP[spotlight.rarity]}>{RARITY_BADGES[spotlight.rarity].text}</Chip>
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
              { Icon: RiCalendarEventLine, tone: "var(--color-brand-sky)", label: "Events in the next 90 days", value: String(totalEventCount) },
              { Icon: RiPulseLine, tone: "var(--color-brand-green)", label: "Happening now", value: String(ongoingCount) },
              { Icon: RiSparklingLine, tone: "var(--color-brand-pink)", label: "Most common type", value: mostCommonEventType ? readableType(mostCommonEventType) : "Stable period" },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl text-text-primary" style={{ background: stat.tone }} aria-hidden>
                  <stat.Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-title-3-semibold text-text-primary">{stat.value}</p>
                  <p className="text-body-2-regular text-text-secondary">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Type filter */}
        {!isLoading && typeKeys.length > 0 && (
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <div className="inline-flex gap-1 rounded-2xl bg-background-secondary-default p-1" role="group" aria-label="Filter by event type">
              {[null, ...typeKeys].map((type) => {
                const active = selectedType === type;
                return (
                  <button
                    key={type ?? "all"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectType(type)}
                    className={cx(
                      "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-body-2-medium outline-none transition-colors duration-150",
                      "focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      active ? "bg-background-primary-default text-text-primary shadow-xs" : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    {type ? readableType(type) : "All"}
                    {type && <span className="text-caption-1-semibold text-text-tertiary">{eventsByType[type]?.length || 0}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Sky ahead */}
        {!isLoading && (
          <div className="grid gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:p-6">
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-title-3-semibold text-text-primary">Sky ahead</h3>
                <div className="flex flex-wrap items-center gap-3 text-caption-1-medium text-text-secondary">
                  {RARITIES.map((rarity) => (
                    <span key={rarity} className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full" style={{ background: RARITY_TONE[rarity].fill }} aria-hidden />
                      {RARITY_BADGES[rarity].text}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-4">
                {sky.months.map((month) => (
                  <div key={month.key} className="min-w-0">
                    <p className="mb-2 text-body-semibold text-text-primary">{month.label}</p>
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {WEEKDAYS.map((w, i) => (
                        <span key={i} className="pb-1 text-caption-1-medium text-text-tertiary" aria-hidden>{w}</span>
                      ))}
                      {Array.from({ length: month.lead }, (_, i) => <span key={`b${i}`} aria-hidden />)}
                      {month.days.map((day) => {
                        const label = format(day.date, "d");
                        if (!day.top) {
                          return (
                            <span
                              key={day.key}
                              className={cx(
                                "mx-auto flex aspect-square w-full max-w-9 items-center justify-center rounded-full text-body-2-regular text-text-tertiary",
                                day.isToday && "text-text-primary ring-1 ring-accent-500"
                              )}
                            >
                              {label}
                            </span>
                          );
                        }
                        const selected = activeDay?.key === day.key;
                        return (
                          <button
                            key={day.key}
                            type="button"
                            aria-pressed={selected}
                            aria-label={`${format(day.date, "EEEE, MMMM d")}: ${day.events.length} event${day.events.length > 1 ? "s" : ""}`}
                            onClick={() => setPickedDay(day.key)}
                            className={cx(
                              "relative mx-auto flex aspect-square w-full max-w-9 items-center justify-center rounded-full text-body-2-medium outline-none transition-transform duration-150 hover:scale-105",
                              "focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                              selected ? "bg-text-primary text-background-primary-default" : "text-text-primary",
                              day.isToday && !selected && "ring-1 ring-accent-500"
                            )}
                            style={selected ? undefined : { background: RARITY_TONE[day.top].soft }}
                          >
                            {label}
                            <span className="absolute bottom-1 size-1 rounded-full" style={{ background: RARITY_TONE[day.top].fill }} aria-hidden />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="flex min-w-0 flex-col gap-3 rounded-2xl bg-background-secondary-default p-4" aria-live="polite">
              {activeDay ? (
                <>
                  <div>
                    <p className="text-caption-1-semibold uppercase tracking-wider text-text-tertiary">{format(activeDay.date, "EEEE")}</p>
                    <p className="text-title-3-semibold text-text-primary">{format(activeDay.date, "MMMM d")}</p>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {activeDay.events.map((event) => (
                      <li key={event.id}>
                        <button
                          type="button"
                          onClick={() => setOpenEvent(event)}
                          className="flex w-full items-center gap-3 rounded-xl bg-background-primary-default p-3 text-start shadow-xs outline-none transition-colors hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg text-headline-medium" style={{ background: RARITY_TONE[event.rarity].soft }} aria-hidden>
                            {event.emoji}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-body-2-medium text-text-primary">{event.name}</span>
                            <span className="block text-caption-1-regular text-text-tertiary">{RARITY_BADGES[event.rarity].text}</span>
                          </span>
                          <RiArrowRightSLine aria-hidden className="size-4 shrink-0 text-foreground-icon-tertiary" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="m-auto text-center text-body-2-regular text-text-tertiary">
                  No notable events in the next 90 days{selectedType ? ` for ${readableType(selectedType)}` : ""}.
                </p>
              )}
            </aside>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            aria-label="Astrological events views"
            selectedKeys={[activeTab]}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys)[0];
              if (selected === "upcoming" || selected === "planetaryHours") setActiveTab(selected);
            }}
          >
            <SegmentedControlItem id="upcoming">Upcoming</SegmentedControlItem>
            <SegmentedControlItem id="planetaryHours">Planetary Hours</SegmentedControlItem>
          </SegmentedControl>
          {isUpdating && !isLoading && activeTab === "upcoming" && (
            <span role="status" className="inline-flex items-center gap-2 text-body-2-regular text-text-secondary">
              <Spinner size="sm" aria-hidden />
              More events are being calculated.
            </span>
          )}
        </div>

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-error-default bg-background-tertiary-error p-4">
            <p className="text-body-regular text-text-error-primary">{error}</p>
            <Button variant="secondary" size="small" onClick={refreshEvents}>Try again</Button>
          </div>
        )}

        <div className="min-h-[320px]">
          {isLoading && activeTab === "upcoming" && (
            <div className="py-20 text-center">
              <div className="mb-4 flex justify-center"><Spinner aria-label="Calculating events" /></div>
              <h3 className="mb-2 text-title-3-semibold text-text-primary">Calculating Events</h3>
              <p className="text-body-regular text-text-secondary">Scanning 90 days of astronomical data for rare celestial phenomena...</p>
            </div>
          )}

          {!isLoading && (!error || upcomingEvents.length > 0) && activeTab === "upcoming" && (
            filteredEvents.length > 0 ? (
              <div className="flex flex-col gap-6">
                {grouped.map((group) => (
                  <section key={group.id}>
                    <h3 className="mb-2 px-1 text-caption-1-semibold uppercase tracking-wider text-text-tertiary">{group.label}</h3>
                    <ul className="divide-y divide-separator-border overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
                      {group.items.map((event) => (
                        <EventRow key={event.id} event={event} countdown={countdowns[event.id]} onOpen={setOpenEvent} />
                      ))}
                    </ul>
                  </section>
                ))}
                {visible < filteredEvents.length && (
                  <Button variant="secondary" className="self-center" onClick={() => setVisible((v) => v + PAGE)}>
                    Show more ({filteredEvents.length - visible} left)
                  </Button>
                )}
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
              </div>
            )
          )}

          {activeTab === "planetaryHours" && <PlanetaryHours location={locationDisplay} />}
        </div>

        {openEvent && <EventModal event={openEvent} isOpen onClose={() => setOpenEvent(null)} />}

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