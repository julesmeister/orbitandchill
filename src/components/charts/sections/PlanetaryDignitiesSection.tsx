/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { RiEyeLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { NatalChartData } from "../../../utils/natalChart";
import { getComprehensivePlanetaryInterpretation, getPlanetaryDignity } from "../../../utils/astrologicalInterpretations";
import { dignityBadges } from "./dignityPresentation";

interface PlanetaryDignitiesSectionProps {
  chartData: NatalChartData;
  openModal: (title: string, subtitle: string, text: string, icon: string, iconColor: string) => void;
}

const planetSymbols: Record<string, string> = {
  sun: "☉", moon: "☽", mercury: "☿", venus: "♀", mars: "♂",
  jupiter: "♃", saturn: "♄", uranus: "♅", neptune: "♆", pluto: "♇",
  lilith: "⚸", northNode: "☊", southNode: "☋", partOfFortune: "⊕",
};

const descriptions: Record<string, string> = {
  rulership: "Operating at full strength",
  exaltation: "Enhanced and elevated",
  detriment: "Facing challenges",
  fall: "Requires conscious effort",
};

const legend = [
  { key: "rulership", description: "Planet is in its home sign, expressing naturally and powerfully" },
  { key: "exaltation", description: "Planet's best qualities are enhanced and refined" },
  { key: "detriment", description: "Planet struggles to express its nature, requiring adaptation" },
  { key: "fall", description: "Planet's energy is weakened, offering growth opportunities" },
];

const PlanetaryDignitiesSection: React.FC<PlanetaryDignitiesSectionProps> = ({ chartData, openModal }) => {
  if (!chartData?.planets) return null;

  return (
    <section className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="border-b border-separator-border p-4 sm:p-6">
        <h5 className="text-title-3-semibold text-text-primary">Planetary Dignities &amp; Debilities</h5>
        <p className="text-body-regular text-text-secondary">How well each planet expresses its energy in its current sign</p>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
        {chartData.planets.map((planet) => {
          const dignity = getPlanetaryDignity(planet.name, planet.sign);
          const badge = dignityBadges[dignity];
          const name = planet.name.charAt(0).toUpperCase() + planet.name.slice(1);
          const sign = planet.sign ? planet.sign.charAt(0).toUpperCase() + planet.sign.slice(1) : "Unknown";
          return (
            <article key={planet.name} className="flex flex-col gap-3 rounded-xl border border-border-button-default bg-background-secondary-default p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h6 className="text-body-medium text-text-primary">
                  <span aria-hidden="true">{planetSymbols[planet.name] || "●"} </span>
                  {name} in {sign}{planet.retrograde && <span className="text-text-error-primary"> ℞</span>}
                </h6>
                <Chip color={badge?.color || "soft"} variant="caption">
                  {badge ? `${badge.icon} ${badge.label}` : "Neutral"}
                </Chip>
              </div>
              <p className="text-body-regular text-text-secondary">{descriptions[dignity] || "Balanced expression"}</p>
              <div>
                <Button
                  variant="secondary"
                  size="small"
                  leadingIcon={RiEyeLine}
                  onClick={() => openModal(
                    `${name} in ${sign}`,
                    `${badge ? `${badge.icon} ${badge.label} • ` : ""}${planet.house}th House`,
                    getComprehensivePlanetaryInterpretation(planet.name, planet.sign, planet.house, dignity),
                    planetSymbols[planet.name] || "●",
                    "from-purple-400 to-pink-500",
                  )}
                >
                  View more
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="border-t border-separator-border bg-background-secondary-default p-4 sm:p-6">
        <h6 className="mb-3 text-body-medium text-text-primary">Understanding Planetary Dignities</h6>
        <div className="grid gap-3 sm:grid-cols-2">
          {legend.map(({ key, description }) => {
            const badge = dignityBadges[key];
            if (!badge) return null;
            return (
              <div key={key} className="flex items-start gap-2">
                <Chip color={badge.color} variant="caption">{badge.icon} {badge.label}</Chip>
                <p className="text-body-regular text-text-secondary">{description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PlanetaryDignitiesSection;
