"use client";

import type { ComponentType, CSSProperties, ReactNode } from "react";
import { cx } from "@/utils/cx";

type IconType = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** The card surface every Horary panel sits on. */
export function HoraryCard({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx("rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs", className)}>{children}</section>;
}

/** Card header with an icon tile, a title, an optional description and optional actions on the right. */
export function HoraryCardHeader({
  icon: Icon,
  title,
  description,
  actions,
  tint,
}: {
  icon?: IconType;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  tint?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-separator-border px-5 py-4">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border-button-default bg-background-secondary-default"
            style={tint ? { backgroundColor: tint } : undefined}
          >
            <Icon aria-hidden="true" className="size-[18px] text-text-primary" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-body-semibold text-text-primary">{title}</h2>
          {description && <p className="text-caption-1-regular text-text-secondary">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** A small rounded label. tone picks a BoardUI brand tint. */
export function HoraryPill({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "green" | "pink" | "yellow" | "sky" | "lavender" | "error"; className?: string }) {
  const style: CSSProperties | undefined =
    tone === "neutral" || tone === "error" ? undefined : { backgroundColor: "var(--color-brand-" + tone + ")" };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-caption-1-medium",
        tone === "neutral" && "border-border-button-default bg-background-secondary-default text-text-secondary",
        tone === "error" && "border-border-error-default bg-background-tertiary-error text-text-error-primary",
        tone !== "neutral" && tone !== "error" && "border-border-button-default text-text-primary",
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}

/** Answer to tone, shared by the list and the chart header. */
export function answerTone(answer?: string | null): "green" | "pink" | "yellow" | "neutral" {
  if (answer === "Yes") return "green";
  if (answer === "No") return "pink";
  if (answer) return "yellow";
  return "neutral";
}
