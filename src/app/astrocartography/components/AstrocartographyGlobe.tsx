"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Globe from "react-globe.gl";
import type { GlobeMethods } from "react-globe.gl";
import { RiRestartLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { Tag, TagGroup } from "@/components/base/tag-group/tag-group";
import { cx } from "@/utils/cx";
import { PLANET_COLORS } from "@/utils/astrocartographyLineRenderer";

type LatLng = { lat: number; lng: number };
type CountryHit = { countryId: string; countryName: string };
type GeoFeature = { id?: string | number; properties?: { name?: string }; geometry?: { type: string; coordinates: unknown } };

interface GlobeLine {
  planet: string;
  lineType: string;
  color: string;
  coordinates?: LatLng[];
}

interface GlobeParan {
  planet1: string;
  planet2: string;
  latitude: number;
  longitude?: number;
  color?: string;
  crossingType?: string;
}

interface PathDatum {
  planet: string;
  lineType: string;
  color: string;
  points: LatLng[];
  dashed: boolean;
  band: boolean;
}

interface DotDatum {
  lat: number;
  lng: number;
  color: string;
  radius: number;
}

export interface AstrocartographyGlobeProps {
  lines: GlobeLine[];
  parans: GlobeParan[];
  showParans: boolean;
  visiblePlanets: string[];
  onTogglePlanet: (planet: string) => void;
  onMapClick: (lat: number, lng: number, countryInfo?: CountryHit | null) => Promise<void> | void;
  onCountryClick: (countryId: string) => void;
  onLineHover: (planet: string, lineType: string) => void;
  onLineHoverEnd: () => void;
  /** Fill the parent height (full screen) instead of sizing from the width. */
  fill?: boolean;
}

const PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
const LINE_MEANING: Record<string, string> = { MC: "Career", IC: "Home", AC: "Identity", DC: "Relationships" };
const COLORS = PLANET_COLORS as unknown as Record<string, string>;
const colorOf = (planet: string) => COLORS[planet] || "#6B7280";
const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function polygonsOf(feature: GeoFeature): number[][][][] {
  const geometry = feature.geometry;
  if (!geometry) return [];
  if (geometry.type === "Polygon") return [geometry.coordinates as number[][][]];
  if (geometry.type === "MultiPolygon") return geometry.coordinates as number[][][][];
  return [];
}

/** Makes a ring continuous across the 180 degree line so it can be drawn and tested without wrapping. */
function unwrap(ring: number[][]): number[][] {
  const out: number[][] = [];
  let prev = 0;
  for (let i = 0; i < ring.length; i++) {
    let lng = ring[i][0];
    if (i > 0) {
      while (lng - prev > 180) lng -= 360;
      while (lng - prev < -180) lng += 360;
    }
    out.push([lng, ring[i][1]]);
    prev = lng;
  }
  return out;
}

function inRing(lng: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function findCountryExact(features: GeoFeature[], lat: number, lng: number): CountryHit | null {
  for (const feature of features) {
    for (const poly of polygonsOf(feature)) {
      if (poly.length === 0) continue;
      const outer = unwrap(poly[0]);
      for (const shift of [0, 360, -360]) {
        const x = lng + shift;
        if (!inRing(x, lat, outer)) continue;
        let inHole = false;
        for (let h = 1; h < poly.length; h++) {
          if (inRing(x, lat, unwrap(poly[h]))) inHole = true;
        }
        if (!inHole) return { countryId: String(feature.id ?? ""), countryName: feature.properties?.name || "Unknown" };
      }
    }
  }
  return null;
}

const NEAR_KM = 75;

/** The 110m outlines are coarse, so a click on a coastal city can land a few km out to sea. Snap to the nearest country within 75 km. */
function nearestCountry(features: GeoFeature[], lat: number, lng: number): CountryHit | null {
  const kx = 111.32 * Math.cos((lat * Math.PI) / 180);
  const ky = 110.57;
  let best: CountryHit | null = null;
  let bestKm = NEAR_KM;
  for (const feature of features) {
    for (const poly of polygonsOf(feature)) {
      if (poly.length === 0) continue;
      const ring = unwrap(poly[0]);
      for (const shift of [0, 360, -360]) {
        const x0 = lng + shift;
        for (let i = 1; i < ring.length; i++) {
          const ax = (ring[i - 1][0] - x0) * kx;
          const ay = (ring[i - 1][1] - lat) * ky;
          const dx = (ring[i][0] - x0) * kx - ax;
          const dy = (ring[i][1] - lat) * ky - ay;
          const len2 = dx * dx + dy * dy;
          let t = len2 === 0 ? 0 : -(ax * dx + ay * dy) / len2;
          t = Math.max(0, Math.min(1, t));
          const px = ax + t * dx;
          const py = ay + t * dy;
          const d = Math.sqrt(px * px + py * py);
          if (d < bestKm) {
            bestKm = d;
            best = { countryId: String(feature.id ?? ""), countryName: feature.properties?.name || "Unknown" };
          }
        }
      }
    }
  }
  return best;
}

function findCountry(features: GeoFeature[], lat: number, lng: number): CountryHit | null {
  return findCountryExact(features, lat, lng) || nearestCountry(features, lat, lng);
}
/** Paints the land as a field of dots on a light ocean, as an equirectangular image for the globe. */
function buildTexture(features: GeoFeature[], dark: boolean): string {
  const W = 2048;
  const H = 1024;
  const mask = document.createElement("canvas");
  mask.width = W;
  mask.height = H;
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const m = mask.getContext("2d");
  const o = out.getContext("2d");
  if (!m || !o) return "";
  const px = (lng: number) => ((lng + 180) / 360) * W;
  const py = (lat: number) => ((90 - lat) / 180) * H;
  m.fillStyle = "#000000";
  for (const feature of features) {
    for (const poly of polygonsOf(feature)) {
      for (const shift of [-360, 0, 360]) {
        m.beginPath();
        for (const ring of poly) {
          unwrap(ring).forEach((pt, i) => {
            const x = px(pt[0] + shift);
            const y = py(pt[1]);
            if (i === 0) m.moveTo(x, y);
            else m.lineTo(x, y);
          });
          m.closePath();
        }
        m.fill("evenodd");
      }
    }
  }
  m.fillRect(0, py(-80), W, H - py(-80));
  const data = m.getImageData(0, 0, W, H).data;
  o.fillStyle = dark ? "#0f172a" : "#eef4fb";
  o.fillRect(0, 0, W, H);
  o.fillStyle = dark ? "#64748b" : "#94a3b8";
  const step = 7;
  for (let y = step / 2; y < H; y += step) {
    const lat = 90 - (y / H) * 180;
    const spread = 1 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    const sx = step * spread;
    for (let x = sx / 2; x < W; x += sx) {
      const alpha = data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
      if (alpha > 0) {
        o.beginPath();
        o.arc(x, y, 1.7, 0, Math.PI * 2);
        o.fill();
      }
    }
  }
  return out.toDataURL("image/png");
}

export default function AstrocartographyGlobe({
  lines,
  parans,
  showParans,
  visiblePlanets,
  onTogglePlanet,
  onMapClick,
  onCountryClick,
  onLineHover,
  onLineHoverEnd,
  fill = false,
}: AstrocartographyGlobeProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [dark, setDark] = useState(false);
  const [features, setFeatures] = useState<GeoFeature[]>([]);
  const [texture, setTexture] = useState("");
  const [showRings, setShowRings] = useState(showParans);
  const [autoRotate, setAutoRotate] = useState(true);
  const [clicked, setClicked] = useState<LatLng | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setDark(media.matches);
    const onChange = () => setDark(media.matches);
    media.addEventListener("change", onChange);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAutoRotate(false);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => setSize({ w: box.clientWidth, h: box.clientHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/countries-110m.geojson")
      .then((response) => response.json())
      .then((json: { features?: GeoFeature[] }) => {
        if (!cancelled) setFeatures(json.features || []);
      })
      .catch((error) => console.error("Could not load country outlines:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (features.length > 0) setTexture(buildTexture(features, dark));
  }, [features, dark]);

  useEffect(() => {
    const globe = globeRef.current;
    if (globe) globe.controls().autoRotate = autoRotate;
  }, [autoRotate]);

  const width = size.w;
  const height = fill ? Math.max(320, size.h) : Math.round(Math.min(640, Math.max(380, width * 0.62)));

  const paths = useMemo(() => {
    const out: PathDatum[] = [];
    for (const line of lines) {
      if (!line.coordinates || line.coordinates.length < 2) continue;
      const dashed = line.lineType === "AC" || line.lineType === "DC";
      out.push({ planet: line.planet, lineType: line.lineType, color: line.color, points: line.coordinates, dashed, band: false });
    }
    if (showRings) {
      for (const paran of parans.slice(0, 12)) {
        const points: LatLng[] = [];
        for (let lng = -180; lng <= 180; lng += 3) points.push({ lat: paran.latitude, lng });
        out.push({ planet: paran.planet1, lineType: "paran", color: paran.color || colorOf(paran.planet1), points, dashed: false, band: true });
      }
    }
    return out;
  }, [lines, parans, showRings]);

  const paranDots = useMemo(() => {
    if (!showRings) return [] as DotDatum[];
    return parans
      .filter((paran) => typeof paran.longitude === "number")
      .slice(0, 24)
      .map((paran) => ({ lat: paran.latitude, lng: paran.longitude as number, color: paran.color || colorOf(paran.planet1), radius: 0.32 }));
  }, [parans, showRings]);

  const points = useMemo(() => {
    const out: DotDatum[] = paranDots.slice();
    if (clicked) out.push({ lat: clicked.lat, lng: clicked.lng, color: dark ? "#f8fafc" : "#0f172a", radius: 0.5 });
    return out;
  }, [paranDots, clicked, dark]);

  const handleClick = useCallback(
    (lat: number, lng: number) => {
      setClicked({ lat, lng });
      const country = findCountry(features, lat, lng);
      if (country) onCountryClick(country.countryName);
      void onMapClick(lat, lng, country);
    },
    [features, onCountryClick, onMapClick]
  );

  const handleReady = () => {
    const globe = globeRef.current;
    if (!globe) return;
    globe.pointOfView({ lat: 20, lng: 10, altitude: 2.3 }, 0);
    const controls = globe.controls();
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.35;
  };

  const resetView = () => {
    setClicked(null);
    globeRef.current?.pointOfView({ lat: 20, lng: 10, altitude: 2.3 }, 800);
  };

  const asPath = (d: object) => d as PathDatum;
  const asDot = (d: object) => d as DotDatum;

  return (
    <div className={cx("w-full", fill && "flex h-full flex-col")}>
      <div className="flex shrink-0 flex-col gap-3 px-4 pt-4 md:px-6 lg:flex-row lg:items-center lg:justify-between">
        <TagGroup
          aria-label="Planets shown on the globe"
          selectionMode="multiple"
          size="small"
          selectedKeys={visiblePlanets}
          onSelectionChange={(keys) => {
            if (typeof keys === "string") return;
            const next = new Set(Array.from(keys).map(String));
            for (const planet of PLANETS) {
              if (next.has(planet) !== visiblePlanets.includes(planet)) onTogglePlanet(planet);
            }
          }}
        >
          {PLANETS.map((planet) => (
            <Tag key={planet} id={planet} textValue={titleCase(planet)}>
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full ring-1 ring-white/70" style={{ backgroundColor: colorOf(planet) }} />
                {titleCase(planet)}
              </span>
            </Tag>
          ))}
        </TagGroup>
        <div className="flex flex-wrap items-center gap-4">
          <Switch size="sm" isSelected={showRings} onChange={setShowRings}>
            Parans
          </Switch>
          <Switch size="sm" isSelected={autoRotate} onChange={setAutoRotate}>
            Auto-rotate
          </Switch>
          <Button size="small" variant="secondary" leadingIcon={RiRestartLine} onClick={resetView}>
            Reset view
          </Button>
        </div>
      </div>

      <div
        ref={boxRef}
        className={cx("relative flex w-full justify-center overflow-hidden", fill && "min-h-0 flex-1")}
        style={fill ? undefined : { minHeight: height }}
      >
        {width > 0 && (
          <Globe
            ref={globeRef}
            width={width}
            height={height}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl={texture || undefined}
            showAtmosphere
            atmosphereColor={dark ? "#3b82f6" : "#60a5fa"}
            atmosphereAltitude={0.16}
            showGraticules
            onGlobeReady={handleReady}
            onGlobeClick={(coords) => handleClick(coords.lat, coords.lng)}
            pathsData={paths}
            pathPoints="points"
            pathPointLat="lat"
            pathPointLng="lng"
            pathPointAlt={0.004}
            pathColor="color"
            pathStroke={(d: object) => (asPath(d).band ? 0.6 : 1.6)}
            pathDashLength={(d: object) => (asPath(d).dashed || asPath(d).band ? 0.012 : 1)}
            pathDashGap={(d: object) => (asPath(d).dashed || asPath(d).band ? 0.008 : 0)}
            pathDashAnimateTime={(d: object) => (asPath(d).dashed && autoRotate ? 24000 : 0)}
            pathTransitionDuration={0}
            pathLabel={(d: object) => {
              const p = asPath(d);
              const text = p.band ? titleCase(p.planet) + " paran latitude" : titleCase(p.planet) + " " + p.lineType + " (" + (LINE_MEANING[p.lineType] || "") + ")";
              return "<div style=\"padding:4px 8px;border-radius:8px;background:#0f172a;color:#ffffff;font:500 12px Inter,system-ui,sans-serif\">" + text + "</div>";
            }}
            onPathHover={(d: object | null) => {
              if (d && !asPath(d).band) onLineHover(asPath(d).planet, asPath(d).lineType);
              else onLineHoverEnd();
            }}
            onPathClick={(_d: object, _e: MouseEvent, coords: { lat: number; lng: number }) => handleClick(coords.lat, coords.lng)}
            ringsData={paranDots}
            ringLat="lat"
            ringLng="lng"
            ringColor={(d: object) => asDot(d).color}
            ringMaxRadius={2.6}
            ringPropagationSpeed={1.4}
            ringRepeatPeriod={1400}
            pointsData={points}
            pointLat="lat"
            pointLng="lng"
            pointColor="color"
            pointRadius="radius"
            pointAltitude={0.012}
            onPointClick={(d: object) => handleClick(asDot(d).lat, asDot(d).lng)}
          />
        )}
      </div>

      <p className="shrink-0 px-4 pb-4 text-center text-caption-1-regular text-text-tertiary md:px-6">
        Solid lines are MC and IC, dashed lines are AC and DC. Drag to rotate, scroll to zoom, click anywhere to analyze that spot.
      </p>
    </div>
  );
}
