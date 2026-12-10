/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiMoonClearLine, RiSparkling2Fill, RiStarLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

interface AnimatedZodiacCardProps {
  category?: string;
  className?: string;
  showParticles?: boolean;
}

export default function AnimatedZodiacCard({ category = "Astrology", className, showParticles = true }: AnimatedZodiacCardProps) {
  return (
    <div aria-hidden="true" className={cx("relative flex h-full w-full items-center justify-center overflow-hidden bg-background-secondary-default", className)}>
      <div className="absolute inset-4 rounded-2xl border border-separator-border" />
      <div className="relative flex size-28 items-center justify-center rounded-full border border-border-button-default bg-background-primary-default shadow-xs">
        <div className="absolute inset-3 rounded-full border border-separator-border" />
        <RiMoonClearLine className="size-10 text-accent-600" />
        {showParticles && <>
          <RiSparkling2Fill className="absolute -end-3 top-2 size-5 text-accent-500" />
          <RiStarLine className="absolute -start-2 bottom-3 size-4 text-foreground-icon-tertiary" />
        </>}
      </div>
      <span className="absolute bottom-7 start-7 max-w-[70%] truncate text-caption-1-semibold text-text-tertiary">{category.toUpperCase()}</span>
    </div>
  );
}
