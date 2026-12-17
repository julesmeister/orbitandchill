/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { useRouter } from "next/navigation";
import { RiStarLine } from "@remixicon/react";
import { ChartFeatureGrid, ChartHelpLinks, ChartIntroActions } from "./ChartIntroParts";

interface ChartEmptyStateProps {
  isLoading?: boolean;
  loadingTitle?: string;
  loadingDescription?: string;
  isGenerating?: boolean;
  hasBirthData?: boolean;
}

/**
 * Empty state component displayed when no chart is available.
 * Shows dynamic loading messages or the onboarding experience.
 */
export default function ChartEmptyState({
  isLoading = false,
  loadingTitle,
  loadingDescription,
  isGenerating = false,
  hasBirthData = false
}: ChartEmptyStateProps = {}) {
  const router = useRouter();

  const getContent = () => {
    if (isLoading || isGenerating) {
      return {
        title: loadingTitle || (isGenerating ? "Generating Your Chart" : "Loading Chart"),
        description: loadingDescription || (isGenerating ? "Calculating planetary positions and aspects..." : "Loading your chart data..."),
        icon: isGenerating ? "✨" : "🔮",
        showFeatureCards: false
      };
    }
    if (hasBirthData) {
      return {
        title: "Preparing Your Chart",
        description: "Your birth data is ready. We are calculating your cosmic blueprint...",
        icon: "✨",
        showFeatureCards: false
      };
    }
    return {
      title: "Your Cosmic Journey Awaits",
      description: "Unlock the mysteries of your birth chart and discover the celestial blueprint that makes you uniquely you.",
      icon: "⭐",
      showFeatureCards: true
    };
  };

  const content = getContent();

  return (
    <div className="rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs">
      <div className="p-12 text-center">
        <div className="mx-auto mb-8 flex size-16 items-center justify-center rounded-2xl bg-text-primary">
          {isLoading || isGenerating ? (
            <div className="animate-pulse text-2xl">{content.icon}</div>
          ) : (
            <RiStarLine aria-hidden="true" className="size-8 text-text-white" />
          )}
        </div>
        <h2 className="mb-6 text-display-4-semibold text-text-primary">{content.title}</h2>
        <p className="mx-auto mb-12 max-w-3xl text-body-regular text-text-secondary">{content.description}</p>
        {content.showFeatureCards && <ChartFeatureGrid />}
        <ChartIntroActions onCreate={() => router.push("/")} onLearn={() => router.push("/guides/natal-chart")} />
        <ChartHelpLinks />
      </div>
    </div>
  );
}
