/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import React, { useState, useEffect } from "react";
import { RiArrowUpDownLine, RiFlashlightLine, RiInformationLine, RiLightbulbLine, RiLoader4Line, RiMapPinLine, RiSunLine } from "@remixicon/react";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { cx } from "@/utils/cx";
import {
  AstrocartographyAnalysis,
  formatCoordinates,
  LineProximityResult
} from "../../utils/astrocartographyDistanceCalculator";
import { getLocationDescription, cachedReverseGeocode, LocationInfo } from "../../utils/reverseGeocoding";
import { ParanProximity } from "../../utils/paranCalculations";
import { getAstrocartographyInterpretation } from "../../utils/astrocartographyInterpretations";

interface AstrocartographyAnalysisProps {
  analysis: AstrocartographyAnalysis | null;
  isAnalyzing: boolean;
  onClose: () => void;
}

type IconComponent = React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

const CARD = "overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default";
const TILE = "rounded-xl bg-background-secondary-default p-3";
const LABEL = "text-caption-1-medium uppercase tracking-wider text-text-tertiary";
const MONO = "font-mono text-body-semibold text-text-primary";

function Section({ title, icon: Icon, tint, children }: { title: string; icon: IconComponent; tint: string; children: React.ReactNode }) {
  return (
    <section className={CARD}>
      <div className="flex items-center gap-2 border-b border-separator-border px-4 py-2.5" style={{ backgroundColor: tint }}>
        <Icon aria-hidden="true" className="size-4 text-text-primary" />
        <h3 className="text-caption-1-semibold uppercase tracking-wider text-text-primary">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function Swatch({ color }: { color: string }) {
  return <span aria-hidden="true" className="size-4 shrink-0 rounded border border-border-button-default" style={{ backgroundColor: color }} />;
}

function getInfluenceStrength(km: number) {
  if (km <= 50) return { label: "STRONG", dot: "var(--color-text-error-primary)", text: "text-text-error-primary" };
  if (km <= 150) return { label: "MODERATE", dot: "var(--color-brand-yellow-strong)", text: "text-text-primary" };
  return { label: "WEAK", dot: "var(--color-text-tertiary)", text: "text-text-secondary" };
}

const AstrocartographyAnalysisComponent: React.FC<AstrocartographyAnalysisProps> = ({
  analysis,
  isAnalyzing,
  onClose
}) => {
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // Load the place name for the clicked point once per point (the old effect also depended on loadingLocation and re-ran after every fetch)
  useEffect(() => {
    if (!analysis) return undefined;
    if (analysis.locationInfo) {
      setLocationInfo(analysis.locationInfo);
      return undefined;
    }
    let cancelled = false;
    const lat = analysis.clickedPoint.lat;
    const lng = analysis.clickedPoint.lng;
    setLocationInfo(null);
    setLoadingLocation(true);
    cachedReverseGeocode(lat, lng)
      .then((result) => {
        if (!cancelled) setLocationInfo(result);
      })
      .catch((error) => {
        console.error("Failed to load location info:", error);
      })
      .finally(() => {
        if (!cancelled) setLoadingLocation(false);
      });
    return () => {
      cancelled = true;
    };
  }, [analysis?.locationInfo, analysis?.clickedPoint.lat, analysis?.clickedPoint.lng]);

  if (!analysis) return null;

  const { clickedPoint, countryInfo, nearbyLines, crossings, parans } = analysis;
  const coordString = formatCoordinates(clickedPoint.lat, clickedPoint.lng);
  const locationDescription = getLocationDescription(clickedPoint.lat, clickedPoint.lng, locationInfo);

  // Prefer the country found on the map, otherwise fall back to reverse geocoding
  const displayCountry = countryInfo?.countryName || locationInfo?.country;
  const displayCity = locationInfo?.city;
  const displayState = locationInfo?.state;

  const statusColor = locationInfo ? "var(--color-brand-green-strong)" : loadingLocation ? "var(--color-brand-yellow-strong)" : "var(--color-accent-500)";
  const statusLabel = locationInfo ? "GEOCODING ACTIVE" : loadingLocation ? "PROCESSING" : "MAP DETECTION";
  const statusNote = locationInfo ? "OpenStreetMap" : loadingLocation ? "Reverse geocoding..." : countryInfo ? countryInfo.countryName : "Coordinate-based";
  const nothingNearby = nearbyLines.length === 0 && crossings.length === 0 && (!parans || parans.length === 0);

  return (
    <Modal
      isOpen
      isDismissable
      size="xl"
      aria-label="Astrocartography analysis"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader
        title="Astrocartography Analysis"
        icon={RiMapPinLine}
        description={
          loadingLocation ? (
            <span className="inline-flex items-center gap-1.5">
              <RiLoader4Line aria-hidden="true" className="size-3.5 animate-spin" />
              Processing location...
            </span>
          ) : (
            "Coordinate analysis of the selected point"
          )
        }
      />
      <ModalBody>
        <div className="space-y-4">
          <Section title="Location" icon={RiMapPinLine} tint="var(--color-brand-green)">
            <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-3">
              <div className="space-y-3 lg:col-span-2">
                {displayCity ? (
                  <div className="space-y-1">
                    <h4 className="text-title-1-semibold text-text-primary">{displayCity}</h4>
                    {displayState && displayState !== displayCity && (
                      <p className="text-body-medium text-text-secondary">{displayState}</p>
                    )}
                    {displayCountry && (
                      <p className="text-body-2-regular uppercase tracking-wider text-text-secondary">{displayCountry}</p>
                    )}
                  </div>
                ) : loadingLocation ? (
                  <div className="space-y-3">
                    <h4 className="text-title-3-semibold text-text-primary">{countryInfo?.countryName || "Analyzing..."}</h4>
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ) : (
                  <h4 className="text-title-3-semibold text-text-primary">
                    {countryInfo?.countryName || locationDescription || "Unknown Location"}
                  </h4>
                )}
                <div className={TILE}>
                  <p className={LABEL}>Coordinates</p>
                  <p className="font-mono text-body-medium text-text-primary">{coordString}</p>
                  {locationInfo?.formattedAddress && (
                    <p className="mt-1 text-body-2-regular text-text-secondary">{locationInfo.formattedAddress}</p>
                  )}
                </div>
              </div>
              <div className={TILE}>
                <p className={cx(LABEL, "mb-2")}>System Status</p>
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cx("size-2 rounded-full", loadingLocation && !locationInfo && "animate-pulse")}
                    style={{ backgroundColor: statusColor }}
                  />
                  <span className="text-caption-1-medium text-text-secondary">{statusLabel}</span>
                </div>
                <p className="mt-1 text-caption-1-regular text-text-tertiary">{statusNote}</p>
              </div>
            </div>
          </Section>

          {nearbyLines.length > 0 && (
            <Section title="Nearby Power Lines" icon={RiFlashlightLine} tint="var(--color-brand-sky)">
              <div className="space-y-3 p-4">
                {nearbyLines.map((proximityResult, index) => {
                  const influence = getInfluenceStrength(proximityResult.distanceKm);
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-3 rounded-lg border-l-4 bg-background-secondary-default p-3"
                      style={{ borderLeftColor: proximityResult.line.color }}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Swatch color={proximityResult.line.color} />
                        <div className="flex min-w-0 flex-col">
                          <span className="text-body-medium uppercase tracking-wide text-text-primary">
                            {proximityResult.line.planet} / {proximityResult.line.lineType} LINE
                          </span>
                          <div className="mt-1 flex items-center gap-2">
                            <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: influence.dot }} />
                            <span className={cx("text-caption-1-medium uppercase tracking-wider", influence.text)}>{influence.label} INFLUENCE</span>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-end">
                        <span className={MONO}>{Math.round(proximityResult.distanceKm)}</span>
                        <span className="ms-1 text-caption-1-regular text-text-tertiary">KM</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {parans && parans.length > 0 && (
            <Section title="Parans (Crossings)" icon={RiSunLine} tint="var(--color-brand-lavender)">
              <div className="space-y-3 p-4">
                {parans.map((paranProximity, index) => (
                  <div
                    key={index}
                    className="rounded-lg border-l-4 bg-background-secondary-default p-3"
                    style={{ borderLeftColor: paranProximity.paran.color }}
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-wrap items-center gap-3">
                        <Swatch color={paranProximity.paran.color} />
                        <span className="text-body-semibold uppercase tracking-wide text-text-primary">
                          {paranProximity.paran.planet1} &times; {paranProximity.paran.planet2}
                        </span>
                        <span className="rounded-full bg-background-tertiary-default px-2 py-0.5 font-mono text-caption-1-medium uppercase text-text-secondary">
                          {paranProximity.paran.crossingType}
                        </span>
                      </div>
                      <div className="shrink-0 text-end">
                        <div className={MONO}>
                          {Math.round(paranProximity.distanceFromLatitude)}
                          <span className="ms-1 text-caption-1-regular text-text-tertiary">MI</span>
                        </div>
                        <div className="text-caption-1-regular uppercase tracking-wider text-text-tertiary">
                          {paranProximity.influenceStrength} influence
                        </div>
                      </div>
                    </div>
                    <div className="rounded-lg bg-background-primary-default p-3">
                      <p className="text-body-2-regular text-text-secondary">{paranProximity.paran.combinedEnergy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {crossings.length > 0 && (
            <Section title="Line Crossings" icon={RiArrowUpDownLine} tint="var(--color-brand-yellow)">
              <div className="space-y-3 p-4">
                {crossings.map((crossing, index) => (
                  <div key={index} className="flex items-center justify-between gap-3 rounded-lg bg-background-secondary-default p-3">
                    <div>
                      <span className="text-body-semibold uppercase tracking-wide text-text-primary">
                        {crossing.planet1} &times; {crossing.planet2}
                      </span>
                      <p className="text-caption-1-regular uppercase tracking-wider text-text-tertiary">
                        {crossing.lineType1} &times; {crossing.lineType2}
                      </p>
                    </div>
                    <div className={MONO}>
                      {Math.round(crossing.distanceKm)}
                      <span className="ms-1 text-caption-1-regular text-text-tertiary">KM</span>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {nearbyLines.length > 0 && (
            <Section title="Astrological Influences" icon={RiLightbulbLine} tint="var(--color-brand-pink)">
              <div className="space-y-4 p-4">
                {nearbyLines.slice(0, 2).map((proximityResult, index) => {
                  const influence = getInfluenceStrength(proximityResult.distanceKm);
                  return (
                    <div
                      key={index}
                      className="rounded-lg border-l-4 bg-background-secondary-default p-3"
                      style={{ borderLeftColor: proximityResult.line.color }}
                    >
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div className="flex flex-col">
                          <h4 className="text-body-semibold uppercase tracking-wide text-text-primary">
                            {proximityResult.line.planet} / {proximityResult.line.lineType} Line
                          </h4>
                          <div className="mt-1 flex items-center gap-2">
                            <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: influence.dot }} />
                            <span className={cx("text-caption-1-medium uppercase tracking-wider", influence.text)}>{influence.label} INFLUENCE</span>
                          </div>
                        </div>
                        <span className="font-mono text-body-2-regular text-text-secondary">{Math.round(proximityResult.distanceKm)} KM</span>
                      </div>
                      <div className="rounded-lg bg-background-primary-default p-3">
                        <p className="text-body-2-regular text-text-secondary">
                          {getLineInterpretation(proximityResult.line.planet, proximityResult.line.lineType)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {nothingNearby && (
            <section className={cx(CARD, "p-6 text-center")}>
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-background-tertiary-default">
                <RiInformationLine aria-hidden="true" className="size-6 text-text-tertiary" />
              </div>
              <h4 className="mb-2 text-body-semibold uppercase tracking-wide text-text-primary">No Active Influences</h4>
              <p className="mx-auto max-w-md text-body-regular text-text-secondary">
                No significant astrocartography influences detected within 300km of this location. This area appears to be neutral territory.
              </p>
            </section>
          )}
        </div>
      </ModalBody>
    </Modal>
  );
};

/**
 * Get interpretation for a planetary line using the centralized interpretations
 */
function getLineInterpretation(planet: string, lineType: string): string {
  const interpretation = getAstrocartographyInterpretation(planet, lineType as "MC" | "IC" | "AC" | "DC");
  if (interpretation) {
    return interpretation.detailedDescription;
  }
  // Fallback for any missing interpretations
  const lens = lineType === "AC" ? "personal identity" : lineType === "DC" ? "relationships" : lineType === "MC" ? "career and public life" : "home and family";
  return "The " + planet + " " + lineType + " line brings the energy of " + planet + " through the lens of " + lens + ".";
}

export default AstrocartographyAnalysisComponent;
