/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { RiErrorWarningLine, RiSparkling2Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ProgressBar } from "@/components/base/progress/progress";
import { cx } from "@/utils/cx";
import { SpinnerIcon } from "../seedingUi";
import { formatCost, Stat } from "./threadUi";

export interface BulkState {
  running: boolean;
  total: number;
  done: number;
  totals?: { discussions?: number; replies?: number; failed?: number; published?: number; costUsd?: number; errors?: string[] };
  error?: string;
}

export interface BulkGenerateBarProps {
  bulk: BulkState | null;
  /** Number of discussions a new bulk run would cover. */
  itemCount: number;
  range?: { min: number; max: number };
  label?: string;
  isDisabled?: boolean;
  onGenerate: () => void;
  onCancel: () => void;
  /** Show the "published" total (DB runs). */
  showPublished?: boolean;
  className?: string;
}

/** Start/cancel control and progress for a harness bulk run. */
export default function BulkGenerateBar({
  bulk,
  itemCount,
  range,
  label = "Generate replies for all discussions",
  isDisabled = false,
  onGenerate,
  onCancel,
  showPublished = false,
  className,
}: BulkGenerateBarProps) {
  const running = !!bulk?.running;
  const totals = bulk?.totals;

  return (
    <div className={cx("flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body-medium text-text-primary">Thread generator</p>
          <p className="text-body-2-regular text-text-secondary">
            Plans and writes a full thread for {itemCount} {itemCount === 1 ? "discussion" : "discussions"}
            {range ? `, ${range.min}–${range.max} replies each` : ""}.
          </p>
        </div>
        {running ? (
          <Button variant="secondary" size="small" leadingIcon={SpinnerIcon} onClick={onCancel}>
            Cancel
          </Button>
        ) : (
          <Button variant="primary" size="small" leadingIcon={RiSparkling2Line} onClick={onGenerate} disabled={isDisabled || itemCount === 0}>
            {label}
          </Button>
        )}
      </div>

      {bulk && (
        <ProgressBar
          label={running ? "Generating" : bulk.error ? bulk.error : "Finished"}
          value={bulk.done}
          maxValue={Math.max(bulk.total, 1)}
          valueLabel={`${bulk.done} of ${bulk.total} discussions`}
          size="sm"
        />
      )}

      {bulk && !running && totals && (
        <dl className="flex flex-wrap gap-x-4 gap-y-1">
          <Stat label="Replies" value={totals.replies ?? 0} />
          <Stat label="Failed" value={totals.failed ?? 0} />
          {showPublished && <Stat label="Published" value={totals.published ?? 0} />}
          <Stat label="Cost" value={formatCost(totals.costUsd)} />
        </dl>
      )}

      {bulk && !running && totals?.errors?.length ? (
        <p className="flex items-start gap-1.5 text-body-2-regular text-text-error-primary">
          <RiErrorWarningLine className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{totals.errors.join(" · ")}</span>
        </p>
      ) : null}
    </div>
  );
}
