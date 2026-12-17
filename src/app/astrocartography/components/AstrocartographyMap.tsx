/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import WorldMap from "../../../components/WorldMap";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import PlanetToggles from "./PlanetToggles";

const AstrocartographyGlobe = dynamic(() => import("./AstrocartographyGlobe"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center text-body-2-regular text-text-tertiary">Loading globe...</div>
  ),
});

interface AstrocartographyMapProps {
  onCountryClick: (countryId: string) => void;
  onMapClick: (lat: number, lng: number, countryInfo?: { countryId: string; countryName: string } | null) => Promise<void>;
  astrocartographyLines: any[];
  parans: any[];
  onLineHover: (planet: string, lineType: string) => void;
  onLineHoverEnd: () => void;
  hoveredLine: { planet: string; lineType: string } | null;
  showReferencePoints: boolean;
  showParans: boolean;
  visiblePlanets: string[];
  isCalculating: boolean;
  hasAstroData: boolean;
  onTogglePlanet: (planet: string) => void;
}

type MapView = "globe" | "flat";

export default function AstrocartographyMap({
  onCountryClick,
  onMapClick,
  astrocartographyLines,
  parans,
  onLineHover,
  onLineHoverEnd,
  hoveredLine,
  showReferencePoints,
  showParans,
  visiblePlanets,
  isCalculating,
  hasAstroData,
  onTogglePlanet,
}: AstrocartographyMapProps) {
  const [view, setView] = useState<MapView>("globe");

  return (
    <div className="w-full">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs">
        <div className="flex flex-col gap-3 border-b border-separator-border px-4 py-3 md:px-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-body-semibold text-text-primary">Planetary lines</h2>
            <SegmentedControl
              aria-label="Map style"
              selectedKeys={[view]}
              onSelectionChange={(keys) => {
                const next = Array.from(keys)[0];
                if (next === "globe" || next === "flat") setView(next);
              }}
            >
              <SegmentedControlItem id="globe">Globe</SegmentedControlItem>
              <SegmentedControlItem id="flat">Flat map</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <PlanetToggles visiblePlanets={visiblePlanets} onTogglePlanet={onTogglePlanet} />
        </div>

        {view === "globe" ? (
          <AstrocartographyGlobe
            lines={astrocartographyLines}
            parans={parans}
            showParans={showParans}
            visiblePlanets={visiblePlanets}
            onTogglePlanet={onTogglePlanet}
            onMapClick={onMapClick}
            onCountryClick={onCountryClick}
            onLineHover={onLineHover}
            onLineHoverEnd={onLineHoverEnd}
            showPlanetToggles={false}
          />
        ) : (
          <WorldMap
            onCountryClick={onCountryClick}
            onMapClick={onMapClick}
            className="w-full"
            astrocartographyLines={astrocartographyLines}
            parans={parans}
            onLineHover={onLineHover}
            onLineHoverEnd={onLineHoverEnd}
            lineStyle={{ opacity: 0.8, strokeWidth: 2 }}
            showReferencePoints={showReferencePoints}
            showParans={showParans}
          />
        )}

        {isCalculating && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-background-primary-default/60">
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
