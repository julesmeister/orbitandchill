/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { memo } from "react";
import { RiLoader4Line, RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { RegenerateButtonProps } from "../types";

const SpinIcon = ({ className }: { className?: string }) => (
  <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />
);

const RegenerateButton = memo(function RegenerateButton({ onClick, isGenerating }: RegenerateButtonProps) {
  return (
    <div className="border-b border-separator-border p-3">
      <Button
        variant={isGenerating ? "secondary" : "primary"}
        className="h-auto w-full justify-start py-4 ps-3 text-start"
        leadingIcon={isGenerating ? SpinIcon : RiRefreshLine}
        disabled={isGenerating}
        aria-label={isGenerating ? "Regenerating chart in progress" : "Regenerate chart"}
        onClick={onClick}
      >
        <span className="flex flex-col items-start text-start">
          <span className="text-body-semibold">{isGenerating ? "Regenerating Chart..." : "Regenerate Chart"}</span>
          <span id="regenerate-status" className="text-caption-1-regular opacity-80">
            {isGenerating ? "Please wait, creating your chart" : "Generate a fresh version with latest data"}
          </span>
        </span>
      </Button>
    </div>
  );
});

RegenerateButton.displayName = "RegenerateButton";

export default RegenerateButton;
