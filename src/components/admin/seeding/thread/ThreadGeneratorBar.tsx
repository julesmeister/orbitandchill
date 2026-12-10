/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState } from "react";
import type { Key } from "react-aria-components";
import { RiSparkling2Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { NumberField } from "@/components/base/number-field/number-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import { SpinnerIcon } from "../seedingUi";
import { MAX_THREAD_REPLIES, MIXED_MOOD, MOOD_BIAS_OPTIONS, toMoodBias } from "./threadUi";

export interface ThreadGenerateOptions {
  count: number;
  moodBias?: string;
  publish: boolean;
}

export interface ThreadGeneratorBarProps {
  defaultCount: number;
  isRunning: boolean;
  /** Disables Generate (e.g. while a bulk run owns this discussion). */
  isDisabled?: boolean;
  onGenerate: (options: ThreadGenerateOptions) => void;
  onCancel: () => void;
  /** Adds the "Publish immediately" switch (existing discussions only). */
  showPublishToggle?: boolean;
  /** Extra actions rendered after Generate/Cancel. */
  children?: React.ReactNode;
  className?: string;
}

/** Count, mood bias and Generate/Cancel controls for one harness thread run. */
export default function ThreadGeneratorBar({
  defaultCount,
  isRunning,
  isDisabled = false,
  onGenerate,
  onCancel,
  showPublishToggle = false,
  children,
  className,
}: ThreadGeneratorBarProps) {
  const [count, setCount] = useState(defaultCount);
  const [mood, setMood] = useState<string>(MIXED_MOOD);
  const [publish, setPublish] = useState(false);

  const handleMoodChange = (key: Key | null) => setMood(key == null ? MIXED_MOOD : String(key));
  const safeCount = Number.isFinite(count) ? Math.min(MAX_THREAD_REPLIES, Math.max(1, Math.round(count))) : defaultCount;

  return (
    <div className={cx("flex flex-wrap items-end gap-3", className)}>
      <NumberField
        label="Replies"
        size="small"
        value={count}
        onChange={setCount}
        minValue={1}
        maxValue={MAX_THREAD_REPLIES}
        isDisabled={isRunning}
        className="w-32"
      />
      <Select
        label="Mood bias"
        size="sm"
        selectedKey={mood}
        onSelectionChange={handleMoodChange}
        isDisabled={isRunning}
        className="w-44"
        popoverClassName="w-(--trigger-width)"
      >
        {MOOD_BIAS_OPTIONS.map((option) => (
          <SelectItem key={option.id} id={option.id} textValue={option.label}>
            {option.label}
          </SelectItem>
        ))}
      </Select>
      {showPublishToggle && (
        <Switch isSelected={publish} onChange={setPublish} isDisabled={isRunning} size="sm" className="mb-2">
          Publish immediately
        </Switch>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {isRunning ? (
          <Button variant="secondary" size="small" leadingIcon={SpinnerIcon} onClick={onCancel}>
            Cancel
          </Button>
        ) : (
          <Button
            variant="primary"
            size="small"
            leadingIcon={RiSparkling2Line}
            disabled={isDisabled}
            onClick={() => onGenerate({ count: safeCount, moodBias: toMoodBias(mood), publish })}
          >
            Generate thread
          </Button>
        )}
        {children}
      </div>
    </div>
  );
}
