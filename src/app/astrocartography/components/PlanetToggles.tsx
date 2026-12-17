"use client";

import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { PLANET_COLORS } from "@/utils/astrocartographyLineRenderer";

export const PLANET_ORDER = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];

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

const COLORS = PLANET_COLORS as unknown as Record<string, string>;

/** The text-style variation selector stops Windows from drawing the gender signs as colour emoji. */
export const planetGlyph = (planet: string) => (SYMBOL[planet] || "\u2022") + "\uFE0E";
export const planetColor = (planet: string) => COLORS[planet] || "#6B7280";
const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

interface PlanetTogglesProps {
  visiblePlanets: string[];
  onTogglePlanet: (planet: string) => void;
  className?: string;
}

/** One round BoardUI button per planet, showing its symbol in its line colour. Turned-off planets fade to grey. */
export default function PlanetToggles({ visiblePlanets, onTogglePlanet, className }: PlanetTogglesProps) {
  return (
    <div className={cx("flex flex-wrap items-center gap-1.5", className)} role="group" aria-label="Planets shown on the map">
      {PLANET_ORDER.map((planet) => {
        const on = visiblePlanets.includes(planet);
        return (
          <Button
            key={planet}
            type="button"
            size="small"
            variant={on ? "secondary" : "ghost"}
            aria-pressed={on}
            aria-label={titleCase(planet)}
            title={titleCase(planet)}
            className={cx("size-9 rounded-full p-0", !on && "opacity-40 grayscale")}
            onClick={() => onTogglePlanet(planet)}
          >
            <span aria-hidden="true" className="text-lg leading-none" style={{ color: planetColor(planet) }}>
              {planetGlyph(planet)}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
