import type { ReactNode } from "react";
import { RiArrowDownLine, RiArrowUpLine } from "@remixicon/react";
import LoadingSpinner from "../reusable/LoadingSpinner";
import { cx } from "@/utils/cx";

interface MetricsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  color: "blue" | "green" | "purple" | "yellow" | "red" | "indigo";
  trend?: {
    value: number;
    isPositive: boolean;
  };
  isLoading?: boolean;
}

const brandTint = {
  blue: "var(--color-brand-sky)",
  green: "var(--color-brand-green)",
  purple: "var(--color-brand-pink)",
  yellow: "var(--color-brand-yellow)",
  red: "var(--color-brand-pink)",
  indigo: "var(--color-brand-sky)",
};

const brandStrong = {
  blue: "var(--color-brand-sky-strong)",
  green: "var(--color-brand-green-strong)",
  purple: "var(--color-brand-pink-strong)",
  yellow: "var(--color-brand-yellow-strong)",
  red: "var(--color-brand-pink-strong)",
  indigo: "var(--color-brand-sky-strong)",
};

export default function MetricsCard({
  title,
  value,
  icon,
  color,
  trend,
  isLoading = false,
}: MetricsCardProps) {
  const formatValue = (val: string | number) => {
    if (typeof val === "number") {
      return new Intl.NumberFormat("en-US").format(val);
    }
    return val;
  };

  const TrendIcon = trend && trend.isPositive ? RiArrowUpLine : RiArrowDownLine;

  return (
    <div className="rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs">
      <div className="p-5">
        {isLoading ? (
          <LoadingSpinner variant="dots" size="sm" subtitle="Loading..." />
        ) : (
          <>
            <div className="flex items-center gap-4">
              <div
                className="flex size-12 shrink-0 items-center justify-center rounded-xl text-text-primary"
                style={{ backgroundColor: brandTint[color] }}
              >
                {icon}
              </div>
              <div className="min-w-0 flex-1">
                <dt className="truncate text-body-medium text-text-secondary">{title}</dt>
                <dd className="text-title-1-semibold text-text-primary">{formatValue(value)}</dd>
              </div>
            </div>
            {trend && (
              <div className="mt-4 flex items-center justify-center border-t border-separator-border pt-4">
                <span
                  className={cx(
                    "inline-flex items-center gap-1 text-caption-1-medium",
                    trend.isPositive ? "text-state-success-text" : "text-text-error-primary"
                  )}
                >
                  <TrendIcon aria-hidden="true" className="size-3.5" />
                  {Math.abs(trend.value)}%
                </span>
                <span className="ms-1 text-caption-1-regular text-text-tertiary">vs last month</span>
              </div>
            )}
          </>
        )}
      </div>
      <div className="h-1 rounded-b-2xl" style={{ backgroundColor: brandStrong[color] }} />
    </div>
  );
}
