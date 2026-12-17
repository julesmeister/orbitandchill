/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { RiStarLine } from "@remixicon/react";
import { ChartFeatureGrid, ChartHelpLinks, ChartIntroActions } from "./ChartIntroParts";

interface ChartWelcomeProps {
  onCreateChart?: () => void;
  onLearnMore?: () => void;
}

export default function ChartWelcome({ onCreateChart, onLearnMore }: ChartWelcomeProps) {
  const router = useRouter();

  const handleCreateChart = () => {
    if (onCreateChart) {
      onCreateChart();
    } else {
      router.push("/");
    }
  };

  const handleLearnMore = () => {
    if (onLearnMore) {
      onLearnMore();
    } else {
      router.push("/guides/natal-chart");
    }
  };

  return (
    <div className="rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs">
      <div className="p-12 text-center">
        <div className="mx-auto mb-8 flex size-16 items-center justify-center rounded-2xl bg-text-primary">
          <RiStarLine aria-hidden="true" className="size-8 text-text-white" />
        </div>
        <h2 className="mb-6 text-display-4-semibold text-text-primary">Your Cosmic Journey Awaits</h2>
        <p className="mx-auto mb-12 max-w-3xl text-body-regular text-text-secondary">
          Unlock the mysteries of your birth chart and discover the celestial blueprint that makes you uniquely you.
        </p>
        <ChartFeatureGrid />
        <ChartIntroActions onCreate={handleCreateChart} onLearn={handleLearnMore} />
        <ChartHelpLinks />
      </div>
    </div>
  );
}
