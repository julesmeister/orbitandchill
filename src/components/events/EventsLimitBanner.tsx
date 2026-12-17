/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiAlertLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { useEventsLimits, formatTimeUntilReset } from "@/hooks/useEventsLimits";
import { useUserStore } from "@/store/userStore";

export default function EventsLimitBanner() {
  const { user } = useUserStore();
  const limits = useEventsLimits();
  if (!user || user.subscriptionTier === "premium") return null;

  const dailyPercentage = limits.dailyGenerationUsed / limits.dailyGenerationLimit * 100;
  const monthlyPercentage = limits.monthlyGenerationUsed / limits.monthlyGenerationLimit * 100;
  const storagePercentage = limits.currentStoredEvents / limits.maxStoredEvents * 100;
  const bookmarkPercentage = limits.currentBookmarks / limits.maxBookmarks * 100;
  if (limits.canGenerateEvents && limits.canAddMoreEvents && limits.canBookmarkMore && dailyPercentage < 60 && monthlyPercentage < 70 && storagePercentage < 80 && bookmarkPercentage < 80) return null;

  const dailyRemaining = Math.max(0, limits.dailyGenerationLimit - limits.dailyGenerationUsed);
  const monthlyRemaining = Math.max(0, limits.monthlyGenerationLimit - limits.monthlyGenerationUsed);
  const stats = [
    { label: "Daily generations", used: limits.dailyGenerationUsed, max: limits.dailyGenerationLimit, description: dailyRemaining > 0 ? `${dailyRemaining} remaining today` : `Resets in ${formatTimeUntilReset(limits.nextResetDaily)}` },
    { label: "Monthly generations", used: limits.monthlyGenerationUsed, max: limits.monthlyGenerationLimit, description: monthlyRemaining > 0 ? `${monthlyRemaining} remaining this month` : `Resets in ${formatTimeUntilReset(limits.nextResetMonthly)}` },
    { label: "Stored events", used: limits.currentStoredEvents, max: limits.maxStoredEvents, description: limits.canAddMoreEvents ? `${limits.maxStoredEvents - limits.currentStoredEvents} slots remaining` : "Storage full - delete events or upgrade" },
    { label: "Bookmarks", used: limits.currentBookmarks, max: limits.maxBookmarks, description: limits.canBookmarkMore ? `${limits.maxBookmarks - limits.currentBookmarks} remaining` : "Bookmark limit reached" },
  ];

  return (
    <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
      {(!limits.canGenerateEvents || !limits.canAddMoreEvents) && (
        <div role="alert" className="mb-5 flex items-start gap-3 rounded-2xl bg-status-yellow-background p-4">
          <RiAlertLine aria-hidden="true" className="size-5 shrink-0 text-status-yellow-text" />
          <div><h2 className="text-body-semibold text-text-primary">Limit reached</h2><p className="mt-1 text-body-2-regular text-text-secondary">{limits.limitMessage}</p><Button size="small" className="mt-3">Upgrade to premium</Button></div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-title-3-semibold text-text-primary">Your event limits</h2><Chip color="soft" variant="caption">Free plan</Chip></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-background-secondary-default p-4">
            <div className="flex items-center justify-between gap-2"><span className="text-body-2-medium text-text-secondary">{stat.label}</span><span className="text-body-semibold text-text-primary">{stat.used} / {stat.max}</span></div>
            <ProgressBar className="mt-3" aria-label={stat.label} value={Math.min(stat.used, stat.max)} maxValue={stat.max} showValueLabel={false} description={stat.description} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!limits.canAccessTimeWindows && <Chip color="soft" variant="caption">Time windows</Chip>}
        {!limits.canAccessElectionalData && <Chip color="soft" variant="caption">Electional data</Chip>}
        {!limits.canExportEvents && <Chip color="soft" variant="caption">Export events</Chip>}
        <Button variant="secondary" size="small">View premium benefits</Button>
      </div>
    </section>
  );
}
