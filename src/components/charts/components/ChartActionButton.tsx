/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { memo } from "react";
import { Button } from "@/components/base/buttons/button";
import { ChartActionButtonProps } from "../types";

const ChartActionButton = memo(function ChartActionButton({
  onClick,
  disabled = false,
  icon,
  title,
  subtitle,
  className = "",
  gradientDirection = "right"
}: ChartActionButtonProps) {
  const describedId = title.toLowerCase().replace(/\s+/g, "-") + "-disabled";

  return (
    <div className="p-1">
      <Button
        variant="ghost"
        className="h-auto w-full py-3"
        disabled={disabled}
        aria-label={title + " - " + subtitle}
        onClick={onClick}
      >
        <span className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-10 items-center justify-center rounded-xl bg-text-primary">{icon}</span>
          <span className="text-body-semibold text-text-primary">{title}</span>
          <span className="text-caption-1-regular text-text-tertiary">{subtitle}</span>
        </span>
      </Button>
      {disabled && (
        <span id={describedId} className="sr-only">
          This action is currently disabled. Please ensure all requirements are met.
        </span>
      )}
    </div>
  );
});

ChartActionButton.displayName = "ChartActionButton";

export default ChartActionButton;
