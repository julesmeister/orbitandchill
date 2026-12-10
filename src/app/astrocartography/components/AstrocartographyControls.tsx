/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiFullscreenLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { Counter } from "@/components/base/badges/counter";

interface AstrocartographyControlsProps {
  hasAstroData: boolean;
  isCalculating: boolean;
  visiblePlanets: string[];
  astrocartographyLines: any[];
  astroError: string | null;
  onTogglePlanet: (planet: string) => void;
  showParans: boolean;
  onToggleParans: () => void;
  showReferencePoints: boolean;
  onToggleReferencePoints: () => void;
  onToggleFullscreen: () => void;
  parans?: any[];
}

export default function AstrocartographyControls({
  hasAstroData,
  isCalculating,
  visiblePlanets,
  astrocartographyLines,
  astroError,
  onTogglePlanet,
  showParans,
  onToggleParans,
  showReferencePoints,
  onToggleReferencePoints,
  onToggleFullscreen,
  parans
}: AstrocartographyControlsProps) {
  return (
    <>
      {/* Map Controls */}
      <div className="px-6 py-3 md:px-12 lg:px-20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-headline-semibold text-text-primary">Interactive world map</h2>
            {(hasAstroData || isCalculating) && (
              <span className="text-caption-1-regular text-text-secondary" role="status">
                {astroError ? "Error calculating lines" : isCalculating ? "Calculating planetary lines..." : `${astrocartographyLines.length} lines calculated`}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch size="sm" isSelected={showParans} onChange={() => onToggleParans()}>
                Parans
              </Switch>
              <Counter color={showParans ? "primary" : "neutral"}>{parans?.length || 0}</Counter>
            </div>
            <Switch size="sm" isSelected={showReferencePoints} onChange={() => onToggleReferencePoints()}>
              Grid
            </Switch>
            <Button variant="secondary" size="small" leadingIcon={RiFullscreenLine} onClick={onToggleFullscreen}>
              Fullscreen
            </Button>
          </div>
        </div>
      </div>

    </>
  );
}
