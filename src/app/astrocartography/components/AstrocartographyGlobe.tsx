"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Globe from "react-globe.gl";
import type { GlobeMethods } from "react-globe.gl";
import { RiRestartLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { cx } from "@/utils/cx";
import { PLANET_COLORS } from "@/utils/astrocartographyLineRenderer";
import { getAstrocartographyInterpretation } from "@/utils/astrocartographyInterpretations";
import { WORLD_CITIES } from "@/data/worldCities";
import PlanetToggles from "./PlanetToggles";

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

interface LineVec {
  line: GlobeLine;
  raw: LatLng[];
  vecs: number[][];
}

interface Place {
  key: string;
  name: string;
  lat: number;
  lng: number;
}

interface Insight {
  key: string;
  planet: string;
  lineType: string;
  place: string;
  country: string;
  lat: number;
  lng: number;
  km: number;
}

interface Bubble extends Insight {
  id: number;
  slot: number;
  shown: boolean;
  text: string;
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
  /** When given, the globe shows its own Parans switch and drives the page state (full screen). */
  onToggleParans?: () => void;
  /** Set to false when the page already shows the planet toggles (the map card does). */
  showPlanetToggles?: boolean;
  /** Fill the parent height (full screen) instead of sizing from the width. */
  fill?: boolean;
}

const PLANETS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
const SYMBOL: Record<string, string> = {
  sun: "\u2609",
  moon: "\u263D",
  mercury: "\u263F",
  venus: "\u2640",
  mars: "\u2642",
  jupiter: "\u2643",
  saturn: "\u2644",
  uranus: "\u2645",
  neptune: "\u2646",
  pluto: "\u2647",
};
const LINE_MEANING: Record<string, string> = { MC: "Career", IC: "Home", AC: "Identity", DC: "Relationships" };
const LINE_AREA: Record<string, string> = { MC: "career and reputation", IC: "home and family", AC: "how others see you", DC: "partners and close bonds" };
const COLORS = PLANET_COLORS as unknown as Record<string, string>;
const colorOf = (planet: string) => COLORS[planet] || "#6B7280";
const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
/** The text-style variation selector stops Windows from drawing the gender signs as colour emoji. */
const glyph = (planet: string) => (SYMBOL[planet] || "\u2022") + "\uFE0E";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const TIP_STYLE = "padding:7px 10px;border-radius:10px;background:#0f172a;color:#ffffff;font:500 12px/1.5 Inter,system-ui,sans-serif;max-width:260px";
const WIDE_PX = 900;
const BUBBLE_LIFE_MS = 6500;
const BUBBLE_EVERY_MS = 3200;
const SLOT_STYLE: CSSProperties[] = [
  { left: 16, top: "9%" },
  { left: 16, top: "55%" },
  { right: 16, top: "13%" },
  { right: 16, top: "59%" },
];
const RAD = Math.PI / 180;

function vec(lat: number, lng: number): number[] {
  const a = lat * RAD;
  const b = lng * RAD;
  return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)];
}

function minKm(v: number[], vecs: number[][]): number {
  let best = -2;
  for (const p of vecs) {
    const d = v[0] * p[0] + v[1] * p[1] + v[2] * p[2];
    if (d > best) best = d;
  }
  return Math.acos(Math.max(-1, Math.min(1, best))) * 6371;
}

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

function inRingWrapped(lng: number, lat: number, ring: number[][]): boolean {
  return inRing(lng, lat, ring) || inRing(lng + 360, lat, ring) || inRing(lng - 360, lat, ring);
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

/** Centre of a country: the average of the outer ring of its largest part (good enough to place a label or a bubble). */
function centroidOf(feature: GeoFeature): LatLng | null {
  let biggest: number[][] | null = null;
  for (const poly of polygonsOf(feature)) {
    if (poly.length > 0 && (!biggest || poly[0].length > biggest.length)) biggest = poly[0];
  }
  if (!biggest || biggest.length === 0) return null;
  const ring = unwrap(biggest);
  let sx = 0;
  let sy = 0;
  for (const p of ring) {
    sx += p[0];
    sy += p[1];
  }
  let lng = sx / ring.length;
  while (lng > 180) lng -= 360;
  while (lng < -180) lng += 360;
  return { lat: sy / ring.length, lng };
}

/** First sentence of the interpretation the analysis dialog shows, so the bubbles and the dialog agree. */
function shortMeaning(planet: string, lineType: string): string {
  try {
    const r = getAstrocartographyInterpretation(planet, lineType as "MC" | "IC" | "AC" | "DC");
    const short = r && r.shortDescription ? r.shortDescription.trim() : "";
    if (short) return short.endsWith(".") ? short : short + ".";
    const t = r && r.detailedDescription ? r.detailedDescription.trim() : "";
    if (t) {
      const stop = t.search(/[.!?]\s/);
      const first = stop > 0 ? t.slice(0, stop + 1) : t;
      return first.length > 150 ? first.slice(0, 147).trimEnd() + "..." : first;
    }
  } catch {
    // fall through to the generic sentence
  }
  return titleCase(planet) + " energy is strongest here for " + (LINE_AREA[lineType] || "you") + ".";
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
  onToggleParans,
  showPlanetToggles = true,
}: AstrocartographyGlobeProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [dark, setDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [features, setFeatures] = useState<GeoFeature[]>([]);
  const [texture, setTexture] = useState("");
  const [showRings, setShowRings] = useState(showParans);
  useEffect(() => {
    setShowRings(showParans);
  }, [showParans]);
  const [autoRotate, setAutoRotate] = useState(true);
  const [clicked, setClicked] = useState<LatLng | null>(null);
  const [hoverFeature, setHoverFeature] = useState<GeoFeature | null>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const inView = useRef(true);
  const nextId = useRef(1);
  const pick = useRef(0);
  const timers = useRef<number[]>([]);
  const scheduled = useRef<Set<number>>(new Set());

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setDark(media.matches);
    const onChange = () => setDark(media.matches);
    media.addEventListener("change", onChange);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setAutoRotate(false);
    }
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => setSize({ w: box.clientWidth, h: box.clientHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    measure();
    const io = new IntersectionObserver((entries) => {
      inView.current = entries[0] ? entries[0].isIntersecting : true;
    });
    io.observe(box);
    return () => {
      observer.disconnect();
      io.disconnect();
    };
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
    if (globe) globe.controls().autoRotate = autoRotate && !hoverFeature;
  }, [autoRotate, hoverFeature]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const width = size.w;
  const height = fill ? Math.max(320, size.h) : Math.round(Math.min(640, Math.max(380, width * 0.62)));
  const wide = width >= WIDE_PX;

  const lineVecs = useMemo(() => {
    const out: LineVec[] = [];
    for (const line of lines) {
      if (!line.coordinates || line.coordinates.length < 2) continue;
      out.push({ line, raw: line.coordinates, vecs: line.coordinates.map((p) => vec(p.lat, p.lng)) });
    }
    return out;
  }, [lines]);

  /** Every country in the outline file, with its centre: the same places the flat map names. */
  const places = useMemo(() => {
    const out: Place[] = [];
    for (const f of features) {
      const c = centroidOf(f);
      const name = f.properties?.name;
      if (c && name) out.push({ key: String(f.id ?? name), name, lat: c.lat, lng: c.lng });
    }
    return out;
  }, [features]);

  /** Major cities with the country the outlines put them in, and their closest visible line. */
  const cityInfo = useMemo(() => {
    return WORLD_CITIES.map((c) => {
      const hit = features.length > 0 ? findCountry(features, c.lat, c.lng) : null;
      const v = vec(c.lat, c.lng);
      let best: GlobeLine | null = null;
      let bestKm = Number.POSITIVE_INFINITY;
      for (const lv of lineVecs) {
        const km = minKm(v, lv.vecs);
        if (km < bestKm) {
          bestKm = km;
          best = lv.line;
        }
      }
      return { name: c.name, country: hit ? hit.countryName : c.country, lat: c.lat, lng: c.lng, line: best, km: bestKm };
    });
  }, [features, lineVecs]);

  /** Cities within 300 km of a visible line first (more specific), then countries within 450 km. Each group is shuffled. */
  const insights = useMemo(() => {
    const shuffle = (list: Insight[]) => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = list[i];
        list[i] = list[j];
        list[j] = tmp;
      }
      return list;
    };
    const fromCities: Insight[] = [];
    const fromCountries: Insight[] = [];
    if (lineVecs.length === 0) return fromCities;
    for (const c of cityInfo) {
      if (c.line && c.km <= 300) {
        fromCities.push({ key: "city-" + c.name + c.line.planet + c.line.lineType, planet: c.line.planet, lineType: c.line.lineType, place: c.name, country: c.country, lat: c.lat, lng: c.lng, km: c.km });
      }
    }
    for (const p of places) {
      const v = vec(p.lat, p.lng);
      let best: LineVec | null = null;
      let bestKm = 450;
      for (const lv of lineVecs) {
        const km = minKm(v, lv.vecs);
        if (km < bestKm) {
          bestKm = km;
          best = lv;
        }
      }
      if (best) fromCountries.push({ key: p.key + best.line.planet + best.line.lineType, planet: best.line.planet, lineType: best.line.lineType, place: p.name, country: p.name, lat: p.lat, lng: p.lng, km: bestKm });
    }
    return shuffle(fromCities).concat(shuffle(fromCountries));
  }, [places, cityInfo, lineVecs]);

  const labelCache = useMemo(() => new WeakMap<object, string>(), [lineVecs, cityInfo]);

  const countryLabel = useCallback(
    (feature: GeoFeature) => {
      const cached = labelCache.get(feature);
      if (cached) return cached;
      const name = esc(feature.properties?.name || "Unknown");
      const rings = polygonsOf(feature).filter((p) => p.length > 0).map((p) => unwrap(p[0]));
      const c = centroidOf(feature);
      const rows: Array<{ line: GlobeLine; km: number }> = [];
      for (const lv of lineVecs) {
        let through = false;
        for (let i = 0; i < lv.raw.length && !through; i += 2) {
          const pt = lv.raw[i];
          for (const ring of rings) {
            if (inRingWrapped(pt.lng, pt.lat, ring)) {
              through = true;
              break;
            }
          }
        }
        if (through) {
          rows.push({ line: lv.line, km: 0 });
        } else if (c) {
          const km = minKm(vec(c.lat, c.lng), lv.vecs);
          if (km <= 400) rows.push({ line: lv.line, km });
        }
      }
      rows.sort((a, b) => a.km - b.km);
      const rawName = feature.properties?.name || "";
      const citiesHere = cityInfo
        .filter((ci) => ci.country === rawName && ci.line !== null && ci.km <= 300)
        .sort((a, b) => a.km - b.km)
        .slice(0, 2);
      const cityRows = citiesHere
        .map((ci) => {
          const ln = ci.line as GlobeLine;
          return "<div style=\"opacity:.85\">" + esc(ci.name) + ": <span style=\"color:" + colorOf(ln.planet) + "\">" + glyph(ln.planet) + "</span> " + esc(titleCase(ln.planet)) + " " + esc(ln.lineType) + " " + Math.round(ci.km) + " km</div>";
        })
        .join("");
      const body = rows.length
        ? rows
            .slice(0, 3)
            .map((r) => {
              const where = r.km === 0 ? "runs through" : Math.round(r.km) + " km away";
              return "<div><span style=\"color:" + colorOf(r.line.planet) + "\">" + glyph(r.line.planet) + "</span> " + esc(titleCase(r.line.planet)) + " " + esc(r.line.lineType) + " <span style=\"opacity:.7\">" + where + "</span></div>";
            })
            .join("")
        : "<div style=\"opacity:.7\">No planetary line nearby</div>";
      const html = "<div style=\"" + TIP_STYLE + "\"><div style=\"font-weight:600;margin-bottom:2px\">" + name + "</div>" + body + cityRows + "<div style=\"opacity:.6;margin-top:3px\">Click for the full reading</div></div>";
      labelCache.set(feature, html);
      return html;
    },
    [labelCache, lineVecs, cityInfo]
  );

  const paths = useMemo(() => {
    const out: PathDatum[] = [];
    for (const lv of lineVecs) {
      const dashed = lv.line.lineType === "AC" || lv.line.lineType === "DC";
      out.push({ planet: lv.line.planet, lineType: lv.line.lineType, color: lv.line.color, points: lv.raw, dashed, band: false });
    }
    if (showRings) {
      for (const paran of parans.slice(0, 12)) {
        const points: LatLng[] = [];
        for (let lng = -180; lng <= 180; lng += 3) points.push({ lat: paran.latitude, lng });
        out.push({ planet: paran.planet1, lineType: "paran", color: paran.color || colorOf(paran.planet1), points, dashed: false, band: true });
      }
    }
    return out;
  }, [lineVecs, parans, showRings]);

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

  // Insight bubbles: one appears every few seconds in the empty space beside the globe, then fades away.
  useEffect(() => {
    if (reduced || insights.length === 0) return;
    const max = wide ? 2 : 1;
    const slots = wide ? [0, 1, 2, 3] : [0];
    const spawn = () => {
      if (!inView.current || document.hidden || hoverFeature) return;
      setBubbles((prev) => {
        if (prev.length >= max) return prev;
        const used = new Set(prev.map((b) => b.slot));
        const free = slots.filter((s) => !used.has(s));
        if (free.length === 0) return prev;
        const ins = insights[pick.current % insights.length];
        pick.current += 1;
        if (prev.some((b) => b.key === ins.key)) return prev;
        const where = ins.country && ins.country !== ins.place ? ins.place + ", " + ins.country : ins.place;
        const lead = ins.km < 60 ? "Runs right through " + where + ". " : "About " + Math.round(ins.km) + " km from " + where + ". ";
        return prev.concat({ ...ins, id: nextId.current++, slot: free[Math.floor(Math.random() * free.length)], shown: false, text: lead + shortMeaning(ins.planet, ins.lineType) });
      });
    };
    const first = window.setTimeout(spawn, 900);
    const every = window.setInterval(spawn, BUBBLE_EVERY_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, [insights, wide, reduced, hoverFeature]);

  useEffect(() => {
    for (const b of bubbles) {
      if (scheduled.current.has(b.id)) continue;
      scheduled.current.add(b.id);
      const id = b.id;
      timers.current.push(window.setTimeout(() => setBubbles((prev) => prev.map((x) => (x.id === id ? { ...x, shown: true } : x))), 40));
      timers.current.push(window.setTimeout(() => setBubbles((prev) => prev.map((x) => (x.id === id ? { ...x, shown: false } : x))), BUBBLE_LIFE_MS));
      timers.current.push(
        window.setTimeout(() => {
          setBubbles((prev) => prev.filter((x) => x.id !== id));
          scheduled.current.delete(id);
        }, BUBBLE_LIFE_MS + 600)
      );
    }
  }, [bubbles]);

  useEffect(() => {
    setBubbles([]);
  }, [wide]);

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
  const hoverFill = dark ? "rgba(96,165,250,0.22)" : "rgba(37,99,235,0.14)";
  const hoverStroke = dark ? "rgba(147,197,253,0.9)" : "rgba(37,99,235,0.75)";

  const renderBubble = (b: Bubble, style?: CSSProperties) => (
    <div
      key={b.id}
      className={cx(
        "pointer-events-none w-60 rounded-2xl border border-border-button-default bg-background-primary-default p-3 shadow-dropdown transition-all duration-500",
        style ? "absolute z-10" : "",
        b.shown ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
      )}
      style={style}
    >
      <div className="mb-1 flex items-center gap-1.5 text-caption-1-semibold text-text-primary">
        <span aria-hidden="true" className="text-base leading-none" style={{ color: colorOf(b.planet) }}>
          {glyph(b.planet)}
        </span>
        <span>
          {titleCase(b.planet)} {b.lineType}
        </span>
        <span className="truncate text-text-tertiary">{"\u00B7 " + b.place}</span>
      </div>
      <p className="text-caption-1-regular text-text-secondary">{b.text}</p>
    </div>
  );

  return (
    <div className={cx("w-full [&_.float-tooltip-kap]:!bg-transparent [&_.float-tooltip-kap]:!p-0", fill && "flex h-full flex-col")}>
      <div className="flex shrink-0 flex-col gap-3 px-4 pt-4 md:px-6 lg:flex-row lg:items-center lg:justify-between">
        {showPlanetToggles ? <PlanetToggles visiblePlanets={visiblePlanets} onTogglePlanet={onTogglePlanet} /> : <span />}
        <div className="flex flex-wrap items-center gap-4">
          {onToggleParans && (
            <Switch size="sm" isSelected={showRings} onChange={() => onToggleParans()}>
              Parans
            </Switch>
          )}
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
            polygonsData={features}
            polygonAltitude={(d: object) => (d === hoverFeature ? 0.006 : 0.003)}
            polygonCapColor={(d: object) => (d === hoverFeature ? hoverFill : "rgba(0,0,0,0)")}
            polygonSideColor={() => "rgba(0,0,0,0)"}
            polygonStrokeColor={(d: object) => (d === hoverFeature ? hoverStroke : "rgba(0,0,0,0)")}
            polygonsTransitionDuration={150}
            polygonLabel={(d: object) => countryLabel(d as GeoFeature)}
            onPolygonHover={(d: object | null) => setHoverFeature((d as GeoFeature | null) || null)}
            onPolygonClick={(_d: object, _e: MouseEvent, coords: { lat: number; lng: number }) => handleClick(coords.lat, coords.lng)}
            pathsData={paths}
            pathPoints="points"
            pathPointLat="lat"
            pathPointLng="lng"
            pathPointAlt={0.008}
            pathColor="color"
            pathStroke={(d: object) => (asPath(d).band ? 0.6 : 1.6)}
            pathDashLength={(d: object) => (asPath(d).dashed || asPath(d).band ? 0.012 : 1)}
            pathDashGap={(d: object) => (asPath(d).dashed || asPath(d).band ? 0.008 : 0)}
            pathDashAnimateTime={(d: object) => (asPath(d).dashed && autoRotate ? 24000 : 0)}
            pathTransitionDuration={0}
            pathLabel={(d: object) => {
              const p = asPath(d);
              const text = p.band ? titleCase(p.planet) + " paran latitude" : titleCase(p.planet) + " " + p.lineType + " (" + (LINE_MEANING[p.lineType] || "") + ")";
              return "<div style=\"" + TIP_STYLE + "\">" + glyph(p.planet) + " " + esc(text) + "</div>";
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
        {wide && <div aria-live="polite">{bubbles.map((b) => renderBubble(b, SLOT_STYLE[b.slot]))}</div>}
      </div>

      {!wide && (
        <div className="flex min-h-24 shrink-0 justify-center px-4" aria-live="polite">
          {bubbles.map((b) => renderBubble(b))}
        </div>
      )}

      <p className="shrink-0 px-4 pb-4 text-center text-caption-1-regular text-text-tertiary md:px-6">
        Hover a country to see which lines touch it. Solid lines are MC and IC, dashed lines are AC and DC. Drag to rotate, scroll to zoom, click for the full reading.
      </p>
    </div>
  );
}
