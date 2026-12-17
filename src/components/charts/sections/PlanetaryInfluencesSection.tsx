/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { RiEyeLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { NatalChartData, formatAstrologicalDegree } from "../../../utils/natalChart";
import { getSignInterpretation, getComprehensivePlanetaryInterpretation, getPlanetaryDignity } from "../../../utils/astrologicalInterpretations";
import { dignityBadges } from "./dignityPresentation";
import { InterpretationCard, InterpretationDescription } from "./InterpretationCard";

interface PlanetaryInfluencesSectionProps {
  chartData: NatalChartData;
  openModal: (title: string, subtitle: string, text: string, icon: string, iconColor: string) => void;
}

const planetIcons: Record<string, string> = {
  mercury: "☿", venus: "♀", mars: "♂", jupiter: "♃", saturn: "♄",
  uranus: "♅", neptune: "♆", pluto: "♇", lilith: "⚸",
  northNode: "☊", southNode: "☋", partOfFortune: "⊕",
};

const planetColors: Record<string, string> = {
  mercury: "from-gray-400 to-slate-500", venus: "from-green-400 to-emerald-500",
  mars: "from-red-400 to-rose-500", jupiter: "from-purple-400 to-violet-500",
  saturn: "from-amber-400 to-yellow-500", uranus: "from-cyan-400 to-blue-500",
  neptune: "from-teal-400 to-cyan-500", pluto: "from-indigo-400 to-purple-500",
  lilith: "from-purple-500 to-purple-700", northNode: "from-blue-500 to-blue-700",
  southNode: "from-gray-500 to-gray-700", partOfFortune: "from-yellow-500 to-amber-600",
};

const PlanetaryInfluencesSection: React.FC<PlanetaryInfluencesSectionProps> = ({ chartData, openModal }) => {
  if (!chartData?.planets) return null;

  return (
    <section className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex flex-col gap-1 border-b border-separator-border p-4 sm:p-6">
        <h5 className="text-title-3-semibold text-text-primary">Planetary Influences</h5>
        <p className="text-body-regular text-text-secondary">How different areas of life are expressed</p>
      </div>
      <div className="grid grid-cols-1 gap-3 p-4 sm:p-6">
        {chartData.planets.filter((planet) => !["sun", "moon"].includes(planet.name)).map((planet) => {
          const dignity = getPlanetaryDignity(planet.name, planet.sign);
          const badge = dignityBadges[dignity];
          const sign = planet.sign ? planet.sign.charAt(0).toUpperCase() + planet.sign.slice(1) : "Unknown";
          const name = planet.name.charAt(0).toUpperCase() + planet.name.slice(1);
          const interpretation = getSignInterpretation(planet.sign, planet.name);
          const firstSentence = interpretation.match(/^[^.!?]*[.!?]/)?.[0].trim() || interpretation.substring(0, 80) + "...";

          return (
            <InterpretationCard key={planet.name}>
              <div className="flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:flex-wrap">
                <div className="flex min-w-0 items-start gap-3 sm:flex-1">
                  <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-status-blue-background text-headline-medium text-status-blue-text">
                    {planetIcons[planet.name] || "●"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h6 className="break-words text-headline-medium capitalize text-text-primary">{planet.name} in {sign}</h6>
                    <p className="break-words text-caption-1-regular text-text-secondary">
                      House {planet.house} • {formatAstrologicalDegree(planet.longitude)}
                      {planet.retrograde && <span className="text-text-error-primary"> • Retrograde</span>}
                    </p>
                    {badge && <div className="mt-2"><Chip color={badge.color} variant="caption">{badge.icon} {badge.label}</Chip></div>}
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="small"
                  leadingIcon={RiEyeLine}
                  aria-label={`View more about ${name} in ${sign}`}
                  onClick={() => openModal(
                    `${name} in ${sign}`,
                    `${planet.house}th House • ${formatAstrologicalDegree(planet.longitude)}${planet.retrograde ? " (Retrograde)" : ""}${badge ? ` • ${badge.icon} ${badge.label}` : ""}`,
                    getComprehensivePlanetaryInterpretation(planet.name, planet.sign, planet.house, dignity),
                    planetIcons[planet.name] || "●",
                    planetColors[planet.name] || "from-slate-400 to-gray-500",
                  )}
                >
                  View more
                </Button>
              </div>
              <InterpretationDescription>{firstSentence}</InterpretationDescription>
            </InterpretationCard>
          );
        })}
      </div>
    </section>
  );
};

export default PlanetaryInfluencesSection;
