/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { cx } from "@/utils/cx";

/**
 * Common reusable components for horary astrology tabs.
 * The tabs still pass pastel hex colours; they are mapped here to BoardUI brand tokens so every box follows the theme.
 */

export interface ColoredBoxProps {
  backgroundColor: string;
  textColor?: string;
  borderColor?: string;
  className?: string;
  children: React.ReactNode;
}

export interface BadgeProps {
  label: string;
  backgroundColor: string;
  textColor?: string;
  className?: string;
}

export interface StatCardProps {
  value: number | string;
  label: string;
  backgroundColor: string;
  textColor?: string;
  borderColor?: string;
}

export interface InfoBoxProps {
  title: string;
  content: string | React.ReactNode;
  backgroundColor: string;
  textColor?: string;
  className?: string;
}

export interface DignityBadgeProps {
  type: string;
  backgroundColor: string;
  textColor?: string;
  score?: string;
}

export interface TabConfig {
  id: string;
  label: string;
  icon: string;
}

export interface SectionHeaderProps {
  icon: string;
  title: string;
  size?: "sm" | "lg";
}

const TINTS: Record<string, string> = {
  "#fff3e0": "var(--color-brand-yellow)",
  "#fffde7": "var(--color-brand-yellow)",
  "#f2e356": "var(--color-brand-yellow)",
  "#e3f2fd": "var(--color-brand-sky)",
  "#ffebee": "var(--color-brand-pink)",
  "#e8f5e9": "var(--color-brand-green)",
  "#f0e3ff": "var(--color-brand-lavender)",
  "#f5f5f5": "var(--color-background-secondary-default)",
  "#6b7280": "var(--color-background-tertiary-default)",
  "#51bd94": "var(--color-brand-green-strong)",
  "#29c9ff": "var(--color-brand-sky-strong)",
  "#01bbf9": "var(--color-brand-sky-strong)",
};

/** The BoardUI token for a known pastel, or null for a data colour that should stay as it is. */
export function boardTint(color: string): string | null {
  return TINTS[color.trim().toLowerCase()] || null;
}

export const ColoredBox: React.FC<ColoredBoxProps> = (props) => {
  const { backgroundColor, textColor = "white", className = "", children } = props;
  const tint = boardTint(backgroundColor);
  return (
    <div
      className={cx("rounded-xl border border-border-button-default", tint && "text-text-primary", className)}
      style={tint ? { backgroundColor: tint } : { backgroundColor, color: textColor }}
    >
      {children}
    </div>
  );
};

export const Badge: React.FC<BadgeProps> = ({ label, backgroundColor, textColor = "white", className = "" }) => {
  const tint = boardTint(backgroundColor);
  return (
    <span
      className={cx("inline-flex items-center rounded-full border border-border-button-default px-2 py-0.5 text-caption-1-medium", tint && "text-text-primary", className)}
      style={tint ? { backgroundColor: tint } : { backgroundColor, color: textColor }}
    >
      {label}
    </span>
  );
};

export const StatCard: React.FC<StatCardProps> = (props) => (
  <ColoredBox backgroundColor={props.backgroundColor} textColor={props.textColor} className="p-4 text-center">
    <div className="text-title-1-semibold">{props.value}</div>
    <div className="text-body-2-regular">{props.label}</div>
  </ColoredBox>
);

export const InfoBox: React.FC<InfoBoxProps> = ({ title, content, backgroundColor, textColor = "black", className = "" }) => (
  <ColoredBox backgroundColor={backgroundColor} textColor={textColor} className={cx("p-3", className)}>
    <div className="mb-1 text-body-2-medium">{title}</div>
    <div className="text-body-2-regular">{content}</div>
  </ColoredBox>
);

export const DignityBadge: React.FC<DignityBadgeProps> = ({ type, backgroundColor, textColor = "white", score }) => (
  <div className="flex items-center">
    <span className="mr-2 size-3 rounded-full border border-border-button-default" style={{ backgroundColor }}></span>
    <span style={{ color: textColor }}>
      {type} {score && "(" + score + ")"}
    </span>
  </div>
);

export const SectionHeader: React.FC<SectionHeaderProps> = ({ icon, title, size = "lg" }) => (
  <div className="mb-6 flex items-center">
    <div
      className={cx(
        size === "lg" ? "size-11" : "size-9",
        "mr-3 flex shrink-0 items-center justify-center rounded-xl border border-border-button-default bg-background-secondary-default"
      )}
    >
      <span className={cx("text-text-primary", size === "lg" ? "text-xl" : "text-base")}>{icon}</span>
    </div>
    <h4 className="text-title-3-semibold text-text-primary">{title}</h4>
  </div>
);
