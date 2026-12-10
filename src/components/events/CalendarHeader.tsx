/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface CalendarHeaderProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  onClearAllEvents?: () => void;
}

export default function CalendarHeader({ currentDate, onClearAllEvents }: CalendarHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-separator-border p-5 sm:px-6">
      <div><h2 className="text-title-3-semibold text-text-primary">Electional calendar</h2><p className="mt-1 text-body-2-regular text-text-secondary">{currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p></div>
      {onClearAllEvents && <Button variant="secondary" size="small" leadingIcon={RiDeleteBinLine} title="Clear generated events; bookmarked and manual events are preserved" onClick={onClearAllEvents}>Clear generated events</Button>}
    </div>
  );
}
