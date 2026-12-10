/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import {
  RiCheckboxCircleFill,
  RiCloseCircleLine,
  RiErrorWarningLine,
  RiLoopLeftLine,
  RiStopCircleLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { Spinner } from "@/components/base/spinner/spinner";
import type { PlanItemView, ThreadRun } from "@/hooks/useThreadGenerator";
import { cx } from "@/utils/cx";
import { formatCost, formatDuration, Stat, StanceChip, TooltipChip } from "./threadUi";

export const isRunActive = (run?: ThreadRun) =>
  !!run && (run.status === "starting" || run.status === "planning" || run.status === "writing");

function statusText(run: ThreadRun) {
  const total = run.plan.length || run.requested;
  switch (run.status) {
    case "starting":
    case "planning":
      return "Planning the thread…";
    case "writing":
      return `Writing ${Math.min(run.generated + run.failed + 1, total)} of ${total}`;
    case "done":
      return `Done · ${run.generated} ${run.generated === 1 ? "reply" : "replies"}${run.failed ? `, ${run.failed} failed` : ""}`;
    case "error":
      return `Error: ${run.error || "generation failed"}`;
    case "cancelled":
      return `Cancelled after ${run.generated} ${run.generated === 1 ? "reply" : "replies"}`;
  }
}

function PlanState({ item }: { item: PlanItemView }) {
  switch (item.state) {
    case "pending":
      return <Skeleton shape="text" className="h-4 w-14" />;
    case "retrying":
      return item.issues?.length ? (
        <TooltipChip label="Rewriting" details={item.issues} color="yellow" icon={RiLoopLeftLine} />
      ) : (
        <Chip variant="caption" color="yellow">Rewriting</Chip>
      );
    case "done":
      return (
        <span className="inline-flex items-center gap-1 text-caption-1-medium text-text-secondary">
          <RiCheckboxCircleFill className="size-4 text-accent-600" aria-hidden />
          Written
        </span>
      );
    case "failed":
      return <TooltipChip label="Failed" details={[item.error || "Reply could not be written"]} color="rose" icon={RiCloseCircleLine} />;
  }
}

export interface ThreadRunPanelProps {
  run: ThreadRun;
  title?: React.ReactNode;
  /** Shown while the run is active. */
  onCancel?: () => void;
  /** Shown once the run has finished. */
  onDismiss?: () => void;
  className?: string;
}

/** Live view of one harness run: status, progress, the planned replies and the final cost summary. */
export default function ThreadRunPanel({ run, title, onCancel, onDismiss, className }: ThreadRunPanelProps) {
  const active = isRunActive(run);
  const total = run.plan.length;
  const finished = run.generated + run.failed;
  const summary = run.summary;
  const tone =
    run.status === "error" ? "text-text-error-primary" : run.status === "cancelled" ? "text-text-secondary" : "text-text-primary";

  return (
    <section
      aria-label="Thread generation run"
      aria-busy={active || undefined}
      className={cx("flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {active ? (
            <Spinner size="sm" aria-label="Generating" />
          ) : run.status === "error" ? (
            <RiErrorWarningLine className="size-4 shrink-0 text-text-error-primary" aria-hidden />
          ) : run.status === "cancelled" ? (
            <RiStopCircleLine className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
          ) : (
            <RiCheckboxCircleFill className="size-4 shrink-0 text-accent-600" aria-hidden />
          )}
          <p className={cx("min-w-0 truncate text-body-2-medium", tone)} role="status">
            {title ? <span className="text-text-secondary">{title} · </span> : null}
            {statusText(run)}
          </p>
          {run.mode && <Chip variant="caption" color="soft">{run.mode}</Chip>}
        </div>
        <div className="flex items-center gap-2">
          {active && onCancel && (
            <Button variant="secondary" size="small" onClick={onCancel}>
              Cancel
            </Button>
          )}
          {!active && onDismiss && (
            <Button variant="ghost" size="small" onClick={onDismiss}>
              Dismiss
            </Button>
          )}
        </div>
      </div>

      {total > 0 ? (
        <ProgressBar
          aria-label="Replies written"
          value={finished}
          maxValue={total}
          size="sm"
        />
      ) : active ? (
        <ProgressBar aria-label="Planning" isIndeterminate size="sm" />
      ) : null}

      {total > 0 && (
        <ol className="flex flex-col divide-y divide-separator-border">
          {run.plan.map((item) => {
            const parent = item.parentRef ? run.plan.find((p) => p.ref === item.parentRef) : undefined;
            return (
            <li key={item.ref} className="flex items-center gap-3 py-2">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-body-2-medium text-text-primary">{item.personaName}</span>
                  <StanceChip stance={item.stance} />
                  {item.parentRef && (
                    <span className="text-caption-1-medium text-text-tertiary">
                      replying to {parent ? parent.personaName : "an earlier reply"}
                    </span>
                  )}
                </div>
                <p className="truncate text-body-2-regular text-text-secondary" title={item.point}>
                  {item.point}
                </p>
              </div>
              <div className="flex shrink-0 items-center">
                <PlanState item={item} />
              </div>
            </li>
            );
          })}
        </ol>
      )}

      {!active && summary && (
        <dl className="flex flex-wrap gap-x-4 gap-y-1 border-t border-separator-border pt-3">
          <Stat label="Duration" value={formatDuration(summary.durationMs)} />
          <Stat label="LLM calls" value={summary.llmCalls} />
          <Stat label="Cost" value={formatCost(summary.costUsd)} />
          <Stat label="Regenerations" value={run.regenerations} />
          {summary.models?.length ? <Stat label="Models" value={summary.models.join(", ")} /> : null}
        </dl>
      )}

      {run.published && (
        <p className="text-body-2-regular text-text-secondary">
          Published {run.published.created} {run.published.created === 1 ? "reply" : "replies"} to the discussion
          {run.published.errors.length ? (
            <span className="text-text-error-primary"> · {run.published.errors.length} failed</span>
          ) : null}
        </p>
      )}
    </section>
  );
}
