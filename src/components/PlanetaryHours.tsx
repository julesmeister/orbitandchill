"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { RiCloseLine, RiMapPinLine, RiMoonClearLine, RiSunLine, RiTimerLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { calculatePlanetaryHours, type PlanetaryHour, type PlanetaryHoursData } from "@/utils/planetaryHours";
import { cx } from "@/utils/cx";

const PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

const TONE: Record<string, { soft: string; ink: string; glyph: string; bestFor: string }> = {
  Sun: { soft: "#fdf0b8", ink: "#a16207", glyph: "\u2609", bestFor: "Visibility, leadership and asking for recognition" },
  Moon: { soft: "#e3e8ff", ink: "#4f5bd5", glyph: "\u263D", bestFor: "Rest, home, family and listening to intuition" },
  Mars: { soft: "#ffd9d6", ink: "#c2410c", glyph: "\u2642", bestFor: "Workouts, bold moves and tackling hard tasks" },
  Mercury: { soft: "#cdf3f7", ink: "#0e7490", glyph: "\u263F", bestFor: "Writing, calls, study, errands and deals" },
  Jupiter: { soft: "#ffe6cc", ink: "#b45309", glyph: "\u2643", bestFor: "Planning big, teaching and seeking opportunities" },
  Venus: { soft: "#ffdcef", ink: "#be185d", glyph: "\u2640", bestFor: "Love, beauty, art and smoothing things over" },
  Saturn: { soft: "#e7e5e4", ink: "#57534e", glyph: "\u2644", bestFor: "Deep focus, structure, endings and discipline" },
};

const glyph = (planet: string) => (TONE[planet]?.glyph ?? "") + "\uFE0E";
const clock = (date: Date) => format(date, "h:mm a");

function remaining(ms: number): string {
  if (ms <= 0) return "0m";
  const total = Math.ceil(ms / 60000);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function computeHours(lat: number, lon: number, now: Date, name: string): PlanetaryHoursData {
  const today = calculatePlanetaryHours(lat, lon, now, name);
  if (!today.currentHour && now.getTime() < today.sunrise.getTime()) {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const previous = calculatePlanetaryHours(lat, lon, yesterday, name);
    if (previous.currentHour) return previous;
  }
  return today;
}

function arcPath(c: number, r1: number, r2: number, a0: number, a1: number): string {
  const p = (r: number, a: number) => `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${p(r2, a0)} A ${r2} ${r2} 0 ${large} 1 ${p(r2, a1)} L ${p(r1, a1)} A ${r1} ${r1} 0 ${large} 0 ${p(r1, a0)} Z`;
}

function Dial({ hours, now, current, focus, sunset }: {
  hours: PlanetaryHour[];
  now: Date;
  current: PlanetaryHour | null;
  focus: string | null;
  sunset: Date;
}) {
  const C = 120;
  const start = hours[0].startTime.getTime();
  const end = hours[hours.length - 1].endTime.getTime();
  const span = Math.max(1, end - start);
  const angle = (t: number) => Math.PI + ((t - start) / span) * Math.PI * 2;
  const nowAngle = angle(Math.min(Math.max(now.getTime(), start), end));
  const setAngle = angle(sunset.getTime());
  const tick = (a: number) => ({
    x1: C + 74 * Math.cos(a), y1: C + 74 * Math.sin(a),
    x2: C + 114 * Math.cos(a), y2: C + 114 * Math.sin(a),
  });

  return (
    <svg viewBox="0 0 240 240" className="block h-full w-full" aria-hidden>
      <circle cx={C} cy={C} r={116} fill="var(--color-background-secondary-default)" />
      {hours.map((h) => {
        const a0 = angle(h.startTime.getTime()) + 0.007;
        const a1 = angle(h.endTime.getTime()) - 0.007;
        const mid = (a0 + a1) / 2;
        const isCurrent = current?.hour === h.hour && current.startTime.getTime() === h.startTime.getTime();
        const dim = focus !== null && h.planet !== focus;
        const tone = TONE[h.planet];
        return (
          <g key={h.hour} style={{ opacity: dim ? 0.18 : 1, transition: "opacity 200ms ease" }}>
            <path
              d={arcPath(C, isCurrent ? 76 : 80, isCurrent ? 112 : 106, a0, a1)}
              fill={tone.soft}
              stroke={isCurrent ? tone.ink : "none"}
              strokeWidth={isCurrent ? 1.5 : 0}
            />
            <text
              x={C + 93 * Math.cos(mid)}
              y={C + 93 * Math.sin(mid)}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={isCurrent ? 12 : 10}
              fontFamily="'Segoe UI Symbol', 'Apple Symbols', sans-serif"
              fill={tone.ink}
            >
              {glyph(h.planet)}
            </text>
          </g>
        );
      })}
      <line {...tick(Math.PI)} stroke="var(--color-text-primary)" strokeWidth={1.5} strokeLinecap="round" />
      <line {...tick(setAngle)} stroke="var(--color-text-primary)" strokeWidth={1.5} strokeLinecap="round" />
      <circle
        cx={C + 116 * Math.cos(nowAngle)}
        cy={C + 116 * Math.sin(nowAngle)}
        r={4.5}
        fill="var(--color-text-primary)"
        stroke="var(--color-background-primary-default)"
        strokeWidth={2}
      />
    </svg>
  );
}

function HourRow({ hour, now, focus }: { hour: PlanetaryHour; now: Date; focus: string | null }) {
  const t = now.getTime();
  const start = hour.startTime.getTime();
  const end = hour.endTime.getTime();
  const isCurrent = t >= start && t < end;
  const isPast = end <= t;
  const dim = focus !== null && hour.planet !== focus;
  const tone = TONE[hour.planet];
  const progress = isCurrent ? ((t - start) / (end - start)) * 100 : 0;

  return (
    <li
      className={cx(
        "flex items-center gap-3 px-4 py-3 transition-opacity duration-200",
        isCurrent && "bg-background-secondary-default",
        isPast && !isCurrent && "opacity-50",
        dim && "opacity-20"
      )}
    >
      <span className="w-[4.75rem] shrink-0 text-body-2-medium tabular-nums text-text-secondary">{clock(hour.startTime)}</span>
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-xl text-headline-medium"
        style={{ background: tone.soft, color: tone.ink }}
        aria-hidden
      >
        {glyph(hour.planet)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2">
          <span className="text-body-medium text-text-primary">{hour.planet}</span>
          <span className="text-caption-1-regular text-text-tertiary">Hour {hour.hour}</span>
        </p>
        <p className="truncate text-caption-1-regular text-text-secondary">{tone.bestFor}</p>
        {isCurrent && (
          <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-background-tertiary-default">
            <span className="block h-full rounded-full" style={{ width: `${progress}%`, background: tone.ink }} />
          </span>
        )}
      </div>
      {isCurrent ? (
        <Chip variant="caption" color="blue">Now</Chip>
      ) : (
        <span className="hidden shrink-0 text-caption-1-regular tabular-nums text-text-tertiary sm:inline">
          until {clock(hour.endTime)}
        </span>
      )}
    </li>
  );
}

export default function PlanetaryHours({ location }: {
  location: { name: string; coordinates: { lat: string; lon: string } };
}) {
  const [now, setNow] = useState(() => new Date());
  const [focus, setFocus] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const minuteKey = Math.floor(now.getTime() / 60000);
  const lat = parseFloat(location.coordinates.lat);
  const lon = parseFloat(location.coordinates.lon);

  const result = useMemo(() => {
    try {
      return { data: computeHours(lat, lon, new Date(minuteKey * 60000), location.name), error: null as string | null };
    } catch (error) {
      console.error("Planetary hours calculation error:", error);
      return { data: null, error: "Failed to calculate planetary hours. Please check your location settings." };
    }
  }, [lat, lon, location.name, minuteKey]);

  if (result.error || !result.data) {
    return (
      <div role="alert" className="rounded-3xl border border-border-error-default bg-background-tertiary-error p-6">
        <h3 className="text-title-3-semibold text-text-error-primary">Calculation Error</h3>
        <p className="mt-2 text-body-regular text-text-error-primary">{result.error}</p>
      </div>
    );
  }

  const { hours, sunrise, sunset, dayRuler, date } = result.data;
  const t = now.getTime();
  const currentIndex = hours.findIndex((h) => t >= h.startTime.getTime() && t < h.endTime.getTime());
  const current = currentIndex >= 0 ? hours[currentIndex] : null;
  const upcoming = currentIndex >= 0 ? hours.slice(currentIndex + 1, currentIndex + 4) : hours.slice(0, 3);
  const dayHours = hours.filter((h) => h.isDayHour);
  const nightHours = hours.filter((h) => !h.isDayHour);
  const counts = PLANETS.map((p) => ({ planet: p, count: hours.filter((h) => h.planet === p).length }));
  const tone = current ? TONE[current.planet] : TONE.Saturn;
  const progress = current
    ? ((t - current.startTime.getTime()) / (current.endTime.getTime() - current.startTime.getTime())) * 100
    : 0;

  return (
    <div className="planetary-clock flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Dial */}
        <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-caption-1-semibold uppercase tracking-wider text-text-tertiary">Planetary clock</p>
              <h3 className="text-title-3-semibold text-text-primary">{format(date, "EEEE, MMMM d")}</h3>
            </div>
            <span className="inline-flex min-w-0 items-center gap-1.5 text-body-2-regular text-text-secondary">
              <RiMapPinLine aria-hidden className="size-4 shrink-0 text-foreground-icon-tertiary" />
              <span className="truncate">{location.name.split(",")[0]}</span>
            </span>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[400px]">
            <Dial hours={hours} now={now} current={current} focus={focus} sunset={sunset} />
            <div className="absolute inset-[23%] flex flex-col items-center justify-center text-center" aria-live="polite">
              {current ? (
                <>
                  <span className="text-[2.75rem] leading-none" style={{ color: tone.ink }} aria-hidden>{glyph(current.planet)}</span>
                  <span className="mt-1.5 text-headline-semibold text-text-primary">{current.planet}</span>
                  <span className="text-caption-1-medium tabular-nums text-text-secondary">
                    {remaining(current.endTime.getTime() - t)} left
                  </span>
                </>
              ) : (
                <span className="text-body-2-regular text-text-tertiary">Between cycles</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-caption-1-medium text-text-secondary">
            <span className="inline-flex items-center gap-1.5"><RiSunLine aria-hidden className="size-4" />Day hours run clockwise from sunrise</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-text-primary" aria-hidden />You are here
            </span>
          </div>
        </div>

        {/* Now + next */}
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl p-6" style={{ background: tone.soft }}>
            <p className="text-caption-1-semibold uppercase tracking-wider text-text-secondary">Right now</p>
            {current ? (
              <>
                <div className="mt-3 flex items-center gap-4">
                  <span
                    className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-background-primary-default text-[2rem] shadow-xs"
                    style={{ color: tone.ink }}
                    aria-hidden
                  >
                    {glyph(current.planet)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-title-2-semibold text-text-primary">Hour of {current.planet}</h3>
                    <p className="text-body-2-regular text-text-secondary">
                      {current.isDayHour ? "Day" : "Night"} hour {current.isDayHour ? current.hour : current.hour - 12} of 12
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-body-regular text-text-primary">Good for: {tone.bestFor.toLowerCase()}.</p>
                <div className="mt-4">
                  <span className="block h-1.5 overflow-hidden rounded-full bg-background-primary-default/70">
                    <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${progress}%`, background: tone.ink }} />
                  </span>
                  <p className="mt-2 flex justify-between text-caption-1-medium tabular-nums text-text-secondary">
                    <span>{clock(current.startTime)}</span>
                    <span className="inline-flex items-center gap-1">
                      <RiTimerLine aria-hidden className="size-3.5" />
                      {remaining(current.endTime.getTime() - t)} left
                    </span>
                    <span>{clock(current.endTime)}</span>
                  </p>
                </div>
              </>
            ) : (
              <p className="mt-3 text-body-regular text-text-secondary">The next planetary day begins at sunrise.</p>
            )}
          </div>

          {upcoming.length > 0 && (
            <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-4">
              <p className="mb-2 px-1 text-caption-1-semibold uppercase tracking-wider text-text-tertiary">Coming up</p>
              <ul className="flex flex-col gap-1">
                {upcoming.map((h) => (
                  <li key={`${h.hour}-${h.startTime.getTime()}`} className="flex items-center gap-3 rounded-xl px-2 py-1.5">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-body-medium"
                      style={{ background: TONE[h.planet].soft, color: TONE[h.planet].ink }}
                      aria-hidden
                    >
                      {glyph(h.planet)}
                    </span>
                    <span className="flex-1 text-body-medium text-text-primary">{h.planet}</span>
                    <span className="text-body-2-regular tabular-nums text-text-secondary">{clock(h.startTime)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            {[
              { Icon: RiSunLine, label: "Sunrise", value: clock(sunrise) },
              { Icon: RiMoonClearLine, label: "Sunset", value: clock(sunset) },
              { Icon: null, label: "Day ruler", value: dayRuler },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-border-button-default bg-background-primary-default p-3">
                <p className="flex items-center gap-1.5 text-caption-1-medium text-text-tertiary">
                  {item.Icon ? <item.Icon aria-hidden className="size-3.5" /> : <span aria-hidden style={{ color: TONE[dayRuler]?.ink }}>{glyph(dayRuler)}</span>}
                  {item.label}
                </p>
                <p className="mt-1 truncate text-body-semibold tabular-nums text-text-primary">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Planet finder */}
      <div className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-headline-semibold text-text-primary">Find a planet&apos;s hours</h3>
            <p className="text-body-2-regular text-text-secondary">Highlight when a planet rules today, on the clock and in the schedule.</p>
          </div>
          {focus && (
            <Button variant="ghost" size="small" leadingIcon={RiCloseLine} onClick={() => setFocus(null)}>
              Show all
            </Button>
          )}
        </div>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Highlight a planet">
          {counts.map(({ planet, count }) => {
            const active = focus === planet;
            const t2 = TONE[planet];
            return (
              <button
                key={planet}
                type="button"
                aria-pressed={active}
                onClick={() => setFocus(active ? null : planet)}
                className={cx(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-body-2-medium outline-none transition-colors duration-150",
                  "focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                  active ? "border-transparent text-text-primary" : "border-border-button-default bg-background-primary-default text-text-secondary hover:text-text-primary"
                )}
                style={active ? { background: t2.soft } : undefined}
              >
                <span aria-hidden style={{ color: t2.ink }}>{glyph(planet)}</span>
                {planet}
                <span className="text-caption-1-semibold text-text-tertiary">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Schedule */}
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-4 sm:p-5">
        <Tabs defaultSelectedKey={current && !current.isDayHour ? "night" : "day"}>
          <TabList aria-label="Planetary hours schedule">
            <Tab id="day" icon={RiSunLine} count={dayHours.length}>
              Day · {clock(sunrise)} to {clock(sunset)}
            </Tab>
            <Tab id="night" icon={RiMoonClearLine} count={nightHours.length}>
              Night
            </Tab>
          </TabList>
          <TabPanel id="day">
            <ul className="divide-y divide-separator-border overflow-hidden rounded-2xl border border-border-button-default">
              {dayHours.map((h) => <HourRow key={`d${h.hour}`} hour={h} now={now} focus={focus} />)}
            </ul>
          </TabPanel>
          <TabPanel id="night">
            <ul className="divide-y divide-separator-border overflow-hidden rounded-2xl border border-border-button-default">
              {nightHours.map((h) => <HourRow key={`n${h.hour}`} hour={h} now={now} focus={focus} />)}
            </ul>
          </TabPanel>
        </Tabs>
      </div>

      <details className="group rounded-3xl bg-background-secondary-default p-5">
        <summary className="cursor-pointer list-none text-body-semibold text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
          About planetary hours
        </summary>
        <div className="mt-3 space-y-2 text-body-2-regular text-text-secondary">
          <p>Each hour of the day and night is ruled by one of the seven classical planets, in the Chaldean order: Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon.</p>
          <p>The day starts at sunrise with the hour of that day&apos;s ruler, so Sunday opens with the Sun and Monday with the Moon.</p>
          <p>Hours are not 60 minutes long. Daylight and darkness are each split into 12 equal parts, using real sunrise and sunset for your location.</p>
        </div>
      </details>
    </div>
  );
}