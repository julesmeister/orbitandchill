import React from "react";
import { RiCalendarLine, RiLockLine, RiStarLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { useHoraryLimits, formatTimeUntilReset } from "@/hooks/useHoraryLimits";
import { useUserStore } from "@/store/userStore";

type IconType = React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

function Meter({ icon: Icon, label, used, limit, warnAt, footer }: { icon: IconType; label: string; used: number; limit: number; warnAt: number; footer: string }) {
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  const color = pct >= 100 ? "var(--color-text-error-primary)" : pct >= warnAt ? "var(--color-brand-yellow-strong)" : "var(--color-brand-green-strong)";
  return (
    <div className="min-w-0 flex-1">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-body-2-regular">
        <span className="flex items-center gap-1.5 text-text-secondary">
          <Icon aria-hidden="true" className="size-4 text-text-tertiary" />
          {label}
        </span>
        <span className="text-body-2-medium text-text-primary">
          {used} / {limit}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-background-tertiary-default" role="progressbar" aria-label={label} aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: pct + "%", backgroundColor: color }} />
      </div>
      <p className="mt-1 text-caption-1-regular text-text-tertiary">{footer}</p>
    </div>
  );
}

export default function HoraryLimitBanner() {
  const { user } = useUserStore();
  const limits = useHoraryLimits();

  if (!user || user.subscriptionTier === "premium") return null;
  if (limits.dailyLimit >= 999 && limits.monthlyLimit >= 999) return null;

  const dailyRemaining = Math.max(0, limits.dailyLimit - limits.dailyUsed);
  const monthlyRemaining = Math.max(0, limits.monthlyLimit - limits.monthlyUsed);
  const dailyPct = limits.dailyLimit > 0 ? (limits.dailyUsed / limits.dailyLimit) * 100 : 0;
  const monthlyPct = limits.monthlyLimit > 0 ? (limits.monthlyUsed / limits.monthlyLimit) * 100 : 0;
  const plural = (n: number) => (n === 1 ? "" : "s");

  return (
    <div className="mb-6 space-y-3">
      {!limits.canAskQuestion && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border-button-default p-4 sm:flex-row sm:items-center sm:justify-between" style={{ backgroundColor: "var(--color-brand-yellow)" }}>
          <div className="flex items-start gap-3">
            <RiLockLine aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-text-primary" />
            <div>
              <h3 className="text-body-semibold text-text-primary">Question limit reached</h3>
              <p className="text-body-2-regular text-text-secondary">{limits.limitMessage}</p>
            </div>
          </div>
          <Button variant="primary" size="small" leadingIcon={RiStarLine}>
            Upgrade to Premium
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-xs md:flex-row md:items-center">
        <div className="shrink-0 md:w-40">
          <div className="text-body-semibold text-text-primary">Question limits</div>
          <div className="text-caption-1-medium uppercase tracking-wide text-text-tertiary">Free plan</div>
        </div>
        <Meter
          icon={RiTimeLine}
          label="Today"
          used={limits.dailyUsed}
          limit={limits.dailyLimit}
          warnAt={66}
          footer={dailyRemaining > 0 ? `${dailyRemaining} question${plural(dailyRemaining)} left today` : `Resets in ${formatTimeUntilReset(limits.nextResetDaily)}`}
        />
        <Meter
          icon={RiCalendarLine}
          label="This month"
          used={limits.monthlyUsed}
          limit={limits.monthlyLimit}
          warnAt={80}
          footer={monthlyRemaining > 0 ? `${monthlyRemaining} question${plural(monthlyRemaining)} left this month` : `Resets in ${formatTimeUntilReset(limits.nextResetMonthly)}`}
        />
        {(dailyPct >= 66 || monthlyPct >= 80) && limits.canAskQuestion && (
          <Button variant="secondary" size="small" leadingIcon={RiStarLine}>
            Premium benefits
          </Button>
        )}
      </div>
    </div>
  );
}
