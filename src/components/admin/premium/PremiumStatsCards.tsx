/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo, useMemo } from "react";
import { RiCheckboxCircleLine, RiGiftLine, RiStarLine, RiVipDiamondLine } from "@remixicon/react";
import { StatCards } from "@/components/application/dashboard/stat-cards";
import type { Stat } from "@/components/application/dashboard/stat-cards";
import { PremiumStatsCardsProps } from "@/types/premium";

function share(count: number, total: number) {
  return total === 0 ? "0%" : `${Math.round((count / total) * 100)}%`;
}

function PremiumStatsCards({ features }: PremiumStatsCardsProps) {
  const stats = useMemo<Stat[]>(() => {
    const total = features.length;
    let enabled = 0;
    let premium = 0;
    for (const feature of features) {
      if (feature.isEnabled) enabled++;
      if (feature.isPremium) premium++;
    }
    const free = total - premium;
    return [
      { icon: RiStarLine, label: "Total Features", value: String(total), delta: "All", deltaColor: "neutral" },
      { icon: RiCheckboxCircleLine, label: "Enabled", value: String(enabled), delta: share(enabled, total), deltaColor: "lime" },
      { icon: RiVipDiamondLine, label: "Premium", value: String(premium), delta: share(premium, total), deltaColor: "neutral" },
      { icon: RiGiftLine, label: "Free", value: String(free), delta: share(free, total), deltaColor: "neutral" },
    ];
  }, [features]);

  return <StatCards stats={stats} />;
}

export default memo(PremiumStatsCards);
