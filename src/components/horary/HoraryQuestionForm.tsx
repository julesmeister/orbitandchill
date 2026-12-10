/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import dynamic from "next/dynamic";
import { RiMapPinLine, RiMoonLine, RiQuestionAnswerLine, RiSparkling2Line, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Textarea } from "@/components/base/textarea/textarea";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import HoraryTimeForm from "../forms/HoraryTimeForm";
import VoidMoonCountdown from "./VoidMoonCountdown";
import { HoraryCard, HoraryCardHeader, HoraryPill } from "./HorarySurface";

const LiveClock = dynamic(() => import("./LiveClock"), {
  ssr: false,
  loading: () => <Skeleton className="h-10 w-48" />,
});

interface HoraryQuestionFormProps {
  question: string;
  setQuestion: (question: string) => void;
  isAnalyzing: boolean;
  onSubmit: () => void;
  voidStatus: {
    isVoid: boolean;
    isLoading: boolean;
    moonSign?: string;
    nextSignChange?: Date;
  };
  locationDisplay: {
    name: string;
    shortName: string;
    source: "current" | "birth" | "fallback";
  };
  onShowLocationToast: () => void;
  useCustomTime: boolean;
  setUseCustomTime: (use: boolean) => void;
  customTimeData: any;
  setCustomTimeData: (data: any) => void;
}

const SOURCE_LABEL: Record<string, string> = { current: "Current location", birth: "Birth place", fallback: "Default city" };

export default function HoraryQuestionForm({
  question,
  setQuestion,
  isAnalyzing,
  onSubmit,
  voidStatus,
  locationDisplay,
  onShowLocationToast,
  useCustomTime,
  setUseCustomTime,
  customTimeData,
  setCustomTimeData,
}: HoraryQuestionFormProps) {
  const canSubmit = question.trim().length > 0 && !isAnalyzing && !(useCustomTime && !customTimeData);
  const moonTone = voidStatus.isLoading ? "neutral" : voidStatus.isVoid ? "yellow" : "green";
  const moonLabel = voidStatus.isLoading ? "Checking the Moon" : voidStatus.isVoid ? "Moon void of course" : "Moon active";

  return (
    <HoraryCard>
      <HoraryCardHeader
        icon={RiQuestionAnswerLine}
        title="Ask the oracle"
        description="One sincere question, asked once. Specific questions get clearer charts."
        tint="var(--color-brand-lavender)"
      />

      <div className="grid gap-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4 border-b border-separator-border p-5 md:border-b-0 md:border-r">
          <div className="flex items-center justify-between gap-3">
            <span className="text-caption-1-semibold uppercase tracking-wide text-text-tertiary">Chart time</span>
            <SegmentedControl
              aria-label="Chart time"
              selectedKeys={[useCustomTime ? "custom" : "now"]}
              onSelectionChange={(keys) => {
                const next = Array.from(keys)[0];
                if (next === "now") {
                  setUseCustomTime(false);
                  setCustomTimeData(null);
                } else if (next === "custom") {
                  setUseCustomTime(true);
                }
              }}
            >
              <SegmentedControlItem id="now">Now</SegmentedControlItem>
              <SegmentedControlItem id="custom">Custom</SegmentedControlItem>
            </SegmentedControl>
          </div>

          {!useCustomTime ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-4">
                <div className="mb-1 flex items-center gap-1.5 text-caption-1-medium text-text-tertiary">
                  <RiTimeLine aria-hidden="true" className="size-3.5" />
                  Cast at this moment
                </div>
                <LiveClock />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <HoraryPill tone={moonTone}>
                  <RiMoonLine aria-hidden="true" className="size-3.5" />
                  {moonLabel}
                </HoraryPill>
                {voidStatus.moonSign && <HoraryPill className="capitalize">Moon in {voidStatus.moonSign}</HoraryPill>}
              </div>
              {voidStatus.isVoid && voidStatus.nextSignChange && (
                <VoidMoonCountdown nextSignChange={voidStatus.nextSignChange} className="text-caption-1-regular text-text-secondary" />
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <p className="rounded-xl bg-background-secondary-default p-3 text-caption-1-regular text-text-secondary">
                Horary needs the exact moment and place. Time sets the houses and aspects, location sets the ascendant.
              </p>
              <HoraryTimeForm onSubmit={(data) => setCustomTimeData(data)} onCancel={() => setUseCustomTime(false)} initialData={customTimeData} />
            </div>
          )}

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border-button-default px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <RiMapPinLine aria-hidden="true" className="size-4 shrink-0 text-text-tertiary" />
              <div className="min-w-0">
                <div className="truncate text-body-2-medium text-text-primary">{locationDisplay.shortName}</div>
                <div className="text-caption-1-regular text-text-tertiary">{SOURCE_LABEL[locationDisplay.source] || "Location"}</div>
              </div>
            </div>
            <Button variant="ghost" size="small" onClick={onShowLocationToast}>
              Change
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <Textarea
            label="Your question"
            placeholder="Will I get the job I interviewed for on Monday?"
            value={question}
            onChange={(value: string) => setQuestion(value)}
          />
          <div className="flex items-center justify-between text-caption-1-regular text-text-tertiary">
            <span>Ask about one matter at a time.</span>
            <span>{question.length > 0 ? question.length + " characters" : ""}</span>
          </div>
          <div className="mt-auto">
            <Button variant="primary" className="w-full" leadingIcon={RiSparkling2Line} onClick={onSubmit} disabled={!canSubmit}>
              {isAnalyzing ? "Casting the chart..." : "Cast horary chart"}
            </Button>
            {useCustomTime && !customTimeData && (
              <p className="mt-2 text-center text-caption-1-regular text-text-tertiary">Set and confirm a custom time first.</p>
            )}
          </div>
        </div>
      </div>
    </HoraryCard>
  );
}
