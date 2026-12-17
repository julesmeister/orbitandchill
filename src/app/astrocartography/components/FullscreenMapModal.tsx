/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { RiCloseLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

const AstrocartographyGlobe = dynamic(() => import("./AstrocartographyGlobe"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-body-2-regular text-text-tertiary">Loading globe...</div>
  ),
});

interface FullscreenMapModalProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onCountryClick: (countryId: string) => void;
  onMapClick: (lat: number, lng: number, countryInfo?: { countryId: string; countryName: string } | null) => void;
  astrocartographyLines: any[];
  parans: any[];
  onLineHover: (planet: string, lineType: string) => void;
  onLineHoverEnd: () => void;
  showReferencePoints: boolean;
  showParans: boolean;
  onToggleParans: () => void;
  onToggleReferencePoints: () => void;
  visiblePlanets: string[];
  onTogglePlanet: (planet: string) => void;
  isCalculating: boolean;
}

export default function FullscreenMapModal({
  isFullscreen,
  onToggleFullscreen,
  onCountryClick,
  onMapClick,
  astrocartographyLines,
  parans,
  onLineHover,
  onLineHoverEnd,
  showReferencePoints,
  showParans,
  onToggleParans,
  onToggleReferencePoints,
  visiblePlanets,
  onTogglePlanet,
  isCalculating,
}: FullscreenMapModalProps) {
  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onToggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen, onToggleFullscreen]);

  if (!isFullscreen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background-primary-default" role="dialog" aria-modal="true" aria-label="Planetary lines, full screen">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-separator-border px-4 py-3 md:px-6">
        <h2 className="text-body-semibold text-text-primary">Planetary lines</h2>
        <Button variant="secondary" size="small" iconOnly leadingIcon={RiCloseLine} aria-label="Exit full screen" onClick={onToggleFullscreen} />
      </div>
      <div className="relative min-h-0 flex-1">
        <AstrocartographyGlobe
          fill
          lines={astrocartographyLines}
          parans={parans}
          showParans={showParans}
          visiblePlanets={visiblePlanets}
          onTogglePlanet={onTogglePlanet}
          onToggleParans={onToggleParans}
          onMapClick={onMapClick}
          onCountryClick={onCountryClick}
          onLineHover={onLineHover}
          onLineHoverEnd={onLineHoverEnd}
        />
        {isCalculating && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background-primary-default/60">
            <div className="flex items-center gap-3 rounded-2xl border border-border-button-default bg-background-primary-default px-4 py-3 shadow-dropdown">
              <div className="size-5 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
              <span className="text-body-medium text-text-secondary">Calculating planetary lines...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
