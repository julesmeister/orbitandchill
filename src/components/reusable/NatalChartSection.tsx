/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { RiHashtag, RiHome4Line, RiPlanetLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import NatalChartForm from "@/components/forms/NatalChartForm";
import { NatalChartFormData } from "@/hooks/dataHooks/useFormData";
import ChartPreview from "@/components/charts/ChartPreview";
import { NatalChartSectionConfig } from "@/config/sectionConfigs";
import { User } from "@/types/user";
import "@/components/home/natalHero.css";

const NatalHeroScene = dynamic(() => import("@/components/home/NatalHeroScene"), {
  ssr: false,
  loading: () => <div className="natal-hero__scene--loading" aria-hidden="true" />,
});

const FEATURE_STYLE = [
  { Icon: RiHome4Line, tone: "var(--color-brand-pink)" },
  { Icon: RiHashtag, tone: "var(--color-brand-sky)" },
  { Icon: RiPlanetLine, tone: "var(--color-brand-yellow)" },
];

interface NatalChartSectionProps {
  config: NatalChartSectionConfig;
  user: User | null;
  cachedChart: any;
  shouldShowChart: boolean | null;
  isGenerating: boolean;
  onFormSubmit: (formData: NatalChartFormData) => void;
  onEditData: () => void;
  className?: string;
}

const NatalChartSection: React.FC<NatalChartSectionProps> = ({
  config,
  user,
  cachedChart,
  shouldShowChart,
  isGenerating,
  onFormSubmit,
  onEditData,
  className = "",
}) => {
  const router = useRouter();
  const hasPreview = !!(shouldShowChart && cachedChart && cachedChart.svg && cachedChart.metadata?.birthData);

  return (
    <section className={`natal-hero ${className}`} aria-label="Create your natal chart">
      <div className="natal-hero__frame overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-card">
        <div className="natal-hero__panel natal-hero__panel--form">
          {hasPreview ? (
            <div className="natal-hero__preview">
              <ChartPreview
                svgContent={cachedChart.svg}
                userName={user?.username || "Your"}
                birthData={cachedChart.metadata.birthData}
              />
              <div className="flex gap-2">
                <Button variant="primary" className="flex-1" onClick={() => router.push("/chart")}>
                  {config.actionButtons.viewChart}
                </Button>
                <Button variant="secondary" className="flex-1" onClick={onEditData}>
                  {config.actionButtons.editData}
                </Button>
              </div>
              <div
                className="natal-hero__insights rounded-2xl p-5"
                style={{ backgroundColor: config.quickInsights.backgroundColor }}
              >
                <h4 className="mb-3 text-body-semibold text-text-primary">{config.quickInsights.title}</h4>
                <div className="space-y-1 text-body-regular text-text-primary">
                  {config.quickInsights.items.map((item, index) => (
                    <p key={index}>{item}</p>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="natal-hero__form">
              <NatalChartForm
                onSubmit={onFormSubmit}
                isSubmitting={isGenerating}
                submitText={isGenerating ? "Generating Chart..." : cachedChart ? "View Your Chart" : "Generate Chart"}
                showSubmitButton={true}
              />
            </div>
          )}
        </div>

        <div className="natal-hero__panel natal-hero__panel--visual">
          <NatalHeroScene />
          <ul className="natal-hero__features">
            {config.features.map((feature, index) => {
              const style = FEATURE_STYLE[index % FEATURE_STYLE.length];
              return (
                <li key={feature.title}>
                  <span className="natal-hero__feature-icon" style={{ background: style.tone }} aria-hidden="true">
                    <style.Icon className="size-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-body-2-medium text-text-primary">{feature.title}</h3>
                    <p className="natal-hero__feature-text text-caption-1-regular text-text-secondary">{feature.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default NatalChartSection;
