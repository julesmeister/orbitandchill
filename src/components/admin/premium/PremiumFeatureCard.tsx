/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { type RemixiconComponentType, RiFlashlightLine, RiPieChartLine, RiShareLine, RiSparkling2Line, RiStarLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Switch } from "@/components/base/switch/switch";
import { PremiumFeatureCardProps } from "@/types/premium";

const CATEGORY_ICONS: Record<string, RemixiconComponentType> = {
  chart: RiPieChartLine,
  interpretation: RiSparkling2Line,
  sharing: RiShareLine,
  analysis: RiFlashlightLine,
};

function PremiumFeatureCard({ feature, onToggle }: PremiumFeatureCardProps) {
  const Icon = CATEGORY_ICONS[feature.category] ?? RiStarLine;

  return (
    <div className="flex flex-col gap-4 px-4 py-4 transition-colors hover:bg-background-secondary-hover md:flex-row md:items-center md:justify-between md:px-6">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-tertiary-default">
          <Icon aria-hidden className="size-5 text-foreground-icon-secondary" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-headline-medium text-text-primary">{feature.name}</h4>
            <Chip variant="caption" color="neutral" className="capitalize">
              {feature.category}
            </Chip>
            {feature.component && (
              <Chip variant="caption" color="soft">
                {feature.component}
              </Chip>
            )}
            {feature.isPremium && (
              <Chip variant="caption" color="purple">
                Premium
              </Chip>
            )}
          </div>
          <p className="text-body-regular text-text-secondary">{feature.description}</p>
          {feature.section && <p className="text-caption-1-regular text-text-tertiary">Section: {feature.section}</p>}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-6">
        <Switch size="sm" isSelected={feature.isEnabled} onChange={() => onToggle(feature.id, "isEnabled")}>
          Enabled
        </Switch>
        <Switch size="sm" isSelected={feature.isPremium} onChange={() => onToggle(feature.id, "isPremium")}>
          Premium
        </Switch>
      </div>
    </div>
  );
}

export default memo(PremiumFeatureCard);
