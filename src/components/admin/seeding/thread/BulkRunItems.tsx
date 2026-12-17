/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { discussionRunKey } from "@/hooks/useThreadGenerator";
import type { ThreadRun } from "@/hooks/useThreadGenerator";
import { TooltipChip } from "./threadUi";

const STATUS: Record<ThreadRun["status"], { label: string; color: ChipColor }> = {
  starting: { label: "Queued", color: "soft" },
  planning: { label: "Planning", color: "blue" },
  writing: { label: "Writing", color: "blue" },
  done: { label: "Done", color: "lime" },
  error: { label: "Error", color: "rose" },
  cancelled: { label: "Cancelled", color: "neutral" },
};

/** Per-discussion status rows for a bulk run over existing discussions. */
export default function BulkRunItems({ items, runs }: { items: { id: string; title: string }[]; runs: Record<string, ThreadRun> }) {
  return (
    <ul className="flex flex-col divide-y divide-separator-border">
      {items.map((item) => {
        const run = runs[discussionRunKey(item.id)];
        const total = run?.plan.length || run?.requested || 0;
        return (
          <li key={item.id} className="flex items-center gap-3 py-2">
            <span className="min-w-0 flex-1 truncate text-body-2-medium text-text-primary">{item.title}</span>
            {run && (
              <span className="shrink-0 text-caption-1-medium text-text-tertiary tabular-nums">
                {run.generated}
                {total ? ` / ${total}` : ""} written
                {run.published ? ` · ${run.published.created} published` : ""}
              </span>
            )}
            {run?.status === "error" ? (
              <TooltipChip label="Error" details={[run.error || "Generation failed"]} color="rose" />
            ) : run ? (
              <Chip variant="caption" color={STATUS[run.status].color}>
                {STATUS[run.status].label}
              </Chip>
            ) : (
              <Chip variant="caption" color="soft">Pending</Chip>
            )}
          </li>
        );
      })}
    </ul>
  );
}
