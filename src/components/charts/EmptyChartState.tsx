"use client";
import React from "react";
import { RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface EmptyChartStateProps {
  onGenerateChart: () => void;
  isGenerating: boolean;
}

export default function EmptyChartState({ onGenerateChart, isGenerating }: EmptyChartStateProps) {
  return (
    <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-12 text-center shadow-xs">
      <RiTimeLine aria-hidden="true" className="mx-auto mb-4 size-16 text-foreground-icon-tertiary" />
      <h3 className="mb-2 text-title-3-semibold text-text-primary">Generate Your Chart</h3>
      <p className="mb-6 text-body-regular text-text-secondary">
        Click the button below to create your personalized natal chart
      </p>
      <Button variant="primary" disabled={isGenerating} onClick={onGenerateChart}>
        {isGenerating ? "Generating Chart..." : "Generate Chart"}
      </Button>
    </div>
  );
}
