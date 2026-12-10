/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { RiCalendarLine, RiCloseLine, RiEyeLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface ChartHistoryItem {
  id: string;
  createdAt: string;
  metadata?: { title?: string };
}

interface ChartHistoryProps {
  charts: ChartHistoryItem[];
  onDeleteChart: (chartId: string) => void;
  onViewChart?: (chartId: string) => void;
}

export default function ChartHistory({ charts, onDeleteChart, onViewChart }: ChartHistoryProps) {
  return (
    <div className="border-t border-separator-border bg-background-primary-default">
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-title-3-semibold text-text-primary">Chart History</h3>
          <span
            className="rounded-full border border-border-button-default px-3 py-1 text-caption-1-medium text-text-primary"
            style={{ backgroundColor: "var(--color-brand-yellow)" }}
          >
            {charts.length} chart{charts.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="divide-y divide-separator-border">
          {charts.slice(0, 5).map((chart) => (
            <div key={chart.id} className="group relative py-4">
              <div className="absolute start-0 top-0 h-0 w-1 rounded-full bg-accent-500 transition-all duration-300 group-hover:h-full" />
              <div className="ms-3 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 text-body-medium text-text-primary">{chart.metadata?.title || "Natal Chart"}</div>
                  <div className="flex items-center gap-4 text-caption-1-regular text-text-tertiary">
                    <div className="flex items-center gap-1">
                      <RiCalendarLine aria-hidden="true" className="size-3.5" />
                      {new Date(chart.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </div>
                    <div className="flex items-center gap-1">
                      <RiTimeLine aria-hidden="true" className="size-3.5" />
                      {new Date(chart.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
                  <Button variant="secondary" size="small" iconOnly leadingIcon={RiEyeLine} aria-label="View chart" onClick={() => onViewChart?.(chart.id)} />
                  <Button variant="ghost" size="small" iconOnly leadingIcon={RiCloseLine} aria-label="Delete chart" onClick={() => onDeleteChart(chart.id)} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {charts.length > 5 && (
          <div className="mt-4 border-t border-separator-border pt-4">
            <Button variant="secondary" className="w-full">
              View all {charts.length} charts
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
