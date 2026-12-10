/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { RiCalendarLine, RiEarthLine, RiMapPinLine, RiMap2Line, RiTimeLine, RiUserLine } from "@remixicon/react";
import { BirthData } from "../../types/user";

interface BirthDataSummaryProps {
  birthData: BirthData;
  personName?: string;
  timeZone?: string;
  utcOffset?: number;
}

function formatTimeWithAmPm(time24: string): string {
  if (!time24) return "Unknown";
  const [hours, minutes] = time24.split(":").map(Number);
  if (isNaN(hours) || isNaN(minutes)) return time24;
  const period = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${minutes.toString().padStart(2, "0")} ${period}`;
}

function formatTimeZoneDisplay(timeZone?: string, utcOffset?: number): string {
  if (!timeZone) return "Unknown";
  const offsetStr = utcOffset !== undefined
    ? ` (UTC${utcOffset >= 0 ? "+" : ""}${Math.floor(utcOffset)})`
    : "";
  return `${timeZone.replace(/_/g, " ").replace("/", ", ")}${offsetStr}`;
}

export default function BirthDataSummary({ birthData, personName, timeZone, utcOffset }: BirthDataSummaryProps) {
  const formatCoordinate = (value: string, type: "lat" | "lon"): string => {
    const num = parseFloat(value);
    if (isNaN(num)) return "Unknown";
    const direction = type === "lat" ? (num >= 0 ? "N" : "S") : (num >= 0 ? "E" : "W");
    return `${Math.abs(num).toFixed(4)}° ${direction}`;
  };

  const coordinates = birthData?.coordinates?.lat && birthData?.coordinates?.lon
    ? `${formatCoordinate(birthData.coordinates.lat, "lat")} · ${formatCoordinate(birthData.coordinates.lon, "lon")}`
    : "Unknown";
  const details = [
    {
      label: "Birth date",
      icon: RiCalendarLine,
      value: birthData?.dateOfBirth ? new Date(birthData.dateOfBirth).toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric",
      }) : "Unknown",
    },
    { label: "Birth time", icon: RiTimeLine, value: birthData?.timeOfBirth ? formatTimeWithAmPm(birthData.timeOfBirth) : "Unknown" },
    { label: "Timezone", icon: RiEarthLine, value: timeZone ? formatTimeZoneDisplay(timeZone, utcOffset) : "Not available", hint: "Used for UTC conversion in calculations" },
    { label: "Birth location", icon: RiMapPinLine, value: birthData?.locationOfBirth || "Unknown" },
    { label: "Coordinates", icon: RiMap2Line, value: coordinates },
  ];

  return (
    <section className="bg-background-primary-default">
      <div className="flex items-center gap-3 border-b border-separator-border bg-background-secondary-default p-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-primary-default">
          <RiUserLine aria-hidden="true" className="size-5 text-foreground-icon-primary" />
        </div>
        <div>
          <h3 className="text-headline-medium text-text-primary">Birth Details</h3>
          {personName && <p className="text-caption-1-regular text-text-secondary">for {personName}</p>}
        </div>
      </div>
      <dl className="grid gap-3 p-4">
        {details.map(({ label, icon: Icon, value, hint }) => (
          <div key={label} className="flex items-start gap-3 rounded-xl border border-border-button-default bg-background-primary-default p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background-secondary-default">
              <Icon aria-hidden="true" className="size-4 text-foreground-icon-secondary" />
            </div>
            <div className="min-w-0">
              <dt className="text-caption-1-medium text-text-secondary">{label}</dt>
              <dd className="break-words text-body-medium text-text-primary" dir="auto">{value}</dd>
              {hint && <dd className="text-caption-1-regular text-text-tertiary">{hint}</dd>}
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
