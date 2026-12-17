"use client";
import React from "react";
import { cx } from "@/utils/cx";

interface PanelProps {
  children: React.ReactNode;
  className?: string;
}

export default function Panel({ children, className = "" }: PanelProps) {
  return (
    <div className={cx("rounded-2xl border border-border-button-default bg-background-primary-default p-6 shadow-xs", className)}>
      {children}
    </div>
  );
}
