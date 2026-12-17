/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { Focusable } from "react-aria-components";
import { RiErrorWarningLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { MOOD_OPTIONS } from "@/hooks/useAIConfiguration";
import { cx } from "@/utils/cx";

/** "Mixed" lets the planner choose moods; the rest bias every reply towards one mood. */
export const MIXED_MOOD = "mixed";

export const MOOD_BIAS_OPTIONS = [
  { id: MIXED_MOOD, label: "Mixed" },
  ...MOOD_OPTIONS.map((mood) => ({ id: mood.name, label: `${mood.emoji} ${mood.name.charAt(0).toUpperCase()}${mood.name.slice(1)}` })),
];

export const toMoodBias = (key: string) => (key === MIXED_MOOD ? undefined : key);

export const MAX_THREAD_REPLIES = 25;

export const defaultReplyCount = (range?: { min: number; max: number }) => {
  if (!range) return 5;
  return Math.min(MAX_THREAD_REPLIES, Math.max(1, Math.round((range.min + range.max) / 2)));
};

const STANCES: Record<string, { label: string; color: ChipColor }> = {
  agree: { label: "Agrees", color: "lime" },
  build_on: { label: "Builds on", color: "cyan" },
  disagree: { label: "Disagrees", color: "rose" },
  question: { label: "Asks", color: "blue" },
  personal_story: { label: "Story", color: "purple" },
  correct: { label: "Corrects", color: "orange" },
  joke: { label: "Joke", color: "yellow" },
};

export function StanceChip({ stance, className }: { stance?: string; className?: string }) {
  if (!stance) return null;
  const meta = STANCES[stance] ?? { label: stance.replace(/_/g, " "), color: "neutral" as ChipColor };
  return (
    <Chip variant="caption" color={meta.color} className={className}>
      {meta.label}
    </Chip>
  );
}

/** A chip that lists details (quality issues, errors) in a tooltip on hover or focus. */
export function TooltipChip({
  label,
  details,
  color = "yellow",
  icon: Icon = RiErrorWarningLine,
}: {
  label: React.ReactNode;
  details: string[];
  color?: ChipColor;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
}) {
  return (
    <TooltipTrigger>
      <Focusable>
        <Chip
          tabIndex={0}
          variant="caption"
          color={color}
          className="cursor-default gap-1 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <Icon className="size-3.5" aria-hidden />
          {label}
        </Chip>
      </Focusable>
      <Tooltip size="sm">
        <ul className="flex flex-col gap-1">
          {details.map((detail, i) => (
            <li key={i}>{detail}</li>
          ))}
        </ul>
      </Tooltip>
    </TooltipTrigger>
  );
}

export const formatCost = (costUsd?: number) => (!costUsd ? "free" : `$${costUsd.toFixed(4)}`);

export const formatDuration = (ms?: number) => {
  if (!ms) return "0s";
  if (ms < 1000) return `${ms}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
};

/** Small label/value pair for run summaries; render inside a `<dl>`. */
export function Stat({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={cx("flex items-baseline gap-1.5", className)}>
      <dt className="text-caption-1-medium text-text-tertiary">{label}</dt>
      <dd className="text-caption-1-semibold text-text-primary tabular-nums">{value}</dd>
    </div>
  );
}
