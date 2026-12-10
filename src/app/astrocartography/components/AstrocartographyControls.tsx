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
      <div className="px-6 md:px-12 lg:px-20 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Interactive World Map</h2>
            <p className="text-text-secondary">Click on any country to explore astrological influences</p>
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

      {/* Calculation status */}
      {(hasAstroData || isCalculating) && (
        <div className="px-6 md:px-12 lg:px-20 py-4 border-t border-separator-border">
          <div className="flex items-center gap-2 text-sm text-text-secondary" role="status">
            {astroError ? (
              <span className="text-text-error-primary">Error calculating lines</span>
            ) : hasAstroData ? (
              <>
                <span aria-hidden="true" className="size-2 rounded-full bg-green-500" />
                <span>{astrocartographyLines.length} lines calculated</span>
              </>
            ) : (
              <>
                <span aria-hidden="true" className="size-2 rounded-full bg-yellow-500" />
                <span>No birth data available</span>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
