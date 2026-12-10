import { memo } from "react";
import type { ReactNode } from "react";
import { RiArrowDownLine, RiArrowUpLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Skeleton } from "@/components/base/skeleton/skeleton";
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

const ICON_TONE: Record<MetricsCardProps["color"], string> = {
  blue: "text-chart-4-active",
  green: "text-chart-2-active",
  purple: "text-chart-5-active",
  yellow: "text-chart-8-active",
  red: "text-chart-3-active",
  indigo: "text-chart-9-active",
};

const numberFormatter = new Intl.NumberFormat("en-US");

function formatValue(val: string | number) {
  return typeof val === "number" ? numberFormatter.format(val) : val;
}

function MetricsCard({ title, value, icon, color, trend, isLoading = false }: MetricsCardProps) {
  if (isLoading) {
    return (
      <section
        aria-busy="true"
        className="flex h-full min-w-0 flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5"
      >
        <Skeleton className="size-9" />
        <div className="flex flex-col gap-2">
          <Skeleton shape="text" className="h-3.5 w-24" />
          <Skeleton shape="text" className="h-7 w-20" />
        </div>
        <Skeleton shape="text" className="h-5 w-28" />
      </section>
    );
  }

  const TrendIcon = trend && trend.isPositive ? RiArrowUpLine : RiArrowDownLine;

  return (
    <section className="flex h-full min-w-0 flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <span
        className={cx(
          "flex size-9 items-center justify-center rounded-xl bg-background-secondary-default [&_svg]:size-5",
          ICON_TONE[color],
        )}
        aria-hidden
      >
        {icon}
      </span>
      <dl className="flex min-w-0 flex-col gap-0.5">
        <dt className="truncate text-body-medium text-text-secondary">{title}</dt>
        <dd className="truncate text-title-1-medium text-text-primary tabular-nums">{formatValue(value)}</dd>
      </dl>
      {trend && (
        <div className="mt-auto flex flex-wrap items-center gap-1.5">
          <Chip variant="caption" color={trend.value === 0 ? "neutral" : trend.isPositive ? "lime" : "rose"} className="gap-0.5">
            <TrendIcon aria-hidden className="size-3.5" />
            {Math.abs(trend.value)}%
          </Chip>
          <span className="text-caption-1-regular text-text-tertiary">vs last month</span>
        </div>
      )}
    </section>
  );
}

export default memo(
  MetricsCard,
  (prev, next) =>
    prev.title === next.title &&
    prev.value === next.value &&
    prev.icon === next.icon &&
    prev.color === next.color &&
    prev.isLoading === next.isLoading &&
    prev.trend?.value === next.trend?.value &&
    prev.trend?.isPositive === next.trend?.isPositive,
);
