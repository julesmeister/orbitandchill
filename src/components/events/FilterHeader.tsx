/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";

interface FilterHeaderProps { activeFiltersCount: number; onResetAllFilters: () => void; }
export default function FilterHeader({ activeFiltersCount, onResetAllFilters }: FilterHeaderProps) {
  return <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-headline-semibold text-text-primary">Calendar filters</h3><p className="mt-1 text-body-2-regular text-text-secondary">Refine the timings shown below.</p></div><div className="flex items-center gap-2">{activeFiltersCount > 0 && <Counter color="neutral">{activeFiltersCount}</Counter>}<Button variant="secondary" size="small" leadingIcon={RiRefreshLine} onClick={onResetAllFilters}>Reset</Button></div></div>;
}
