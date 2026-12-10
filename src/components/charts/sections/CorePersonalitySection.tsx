/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { RiEyeLine, RiLockLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { dignityBadges } from "./dignityPresentation";
import { NatalChartData, formatAstrologicalDegree } from "../../../utils/natalChart";
import {
  getSignInterpretation,
  getRisingSignInterpretation,
  getComprehensivePlanetaryInterpretation,
  getPlanetaryDignity,
} from "../../../utils/astrologicalInterpretations";

interface CorePersonalitySectionProps {
  chartData: NatalChartData;
  openModal: (title: string, subtitle: string, text: string, icon: string, iconColor: string) => void;
  isFeaturePremium: (feature: string) => boolean;
  userIsPremium: boolean;
}

const firstSentence = (text: string) => {
  const match = text.match(/^[^.!?]*[.!?]/);
  return match ? match[0].trim() : text.substring(0, 80) + "...";
};

const capitalize = (value: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "Unknown";

const CorePersonalitySection: React.FC<CorePersonalitySectionProps> = ({
  chartData,
  openModal,
  isFeaturePremium,
  userIsPremium,
}) => {
  const sun = chartData?.planets?.find((planet) => planet.name === "sun");
  const moon = chartData?.planets?.find((planet) => planet.name === "moon");
  const rising = chartData?.houses?.[0]?.sign;
  const isLocked = isFeaturePremium("detailed-modals") && !userIsPremium;

  const cards = ([sun, moon] as const).flatMap((planet) => {
    if (!planet) return [];
    const isSun = planet.name === "sun";
    const dignity = getPlanetaryDignity(planet.name, planet.sign);
    const badge = dignityBadges[dignity];
    const label = isSun ? "Sun" : "Moon";
    const symbol = isSun ? "☉" : "☽";
    const theme = isSun ? "Your Core Identity" : "Your Emotional Nature";

    return [{
      label,
      symbol,
      sign: capitalize(planet.sign),
      detail: `House ${planet.house}`,
      description: firstSentence(getSignInterpretation(planet.sign, planet.name)),
      badge,
      symbolClass: isSun
        ? "bg-status-yellow-background text-status-yellow-text"
        : "bg-status-blue-background text-status-blue-text",
      onOpen: () => openModal(
        `${label} in ${capitalize(planet.sign)}`,
        `${planet.house}th House • ${theme}${badge ? ` • ${badge.icon} ${badge.label}` : ""}`,
        getComprehensivePlanetaryInterpretation(planet.name, planet.sign, planet.house, dignity),
        symbol,
        isSun ? "from-yellow-400 to-orange-500" : "from-blue-400 to-indigo-500",
      ),
    }];
  });

  if (rising) {
    cards.push({
      label: "Rising",
      symbol: "↗",
      sign: capitalize(rising),
      detail: formatAstrologicalDegree(chartData.ascendant),
      description: firstSentence(getRisingSignInterpretation(rising)),
      badge: undefined,
      symbolClass: "bg-status-purple-background text-status-purple-text",
      onOpen: () => openModal(
        `${capitalize(rising)} Rising`,
        `${formatAstrologicalDegree(chartData.ascendant)} • Your Public Persona`,
        getRisingSignInterpretation(rising),
        "↗",
        "from-pink-400 to-rose-500",
      ),
    });
  }

  return (
    <section className="flex flex-col gap-5 pb-6">
      <div className="flex flex-col gap-1">
        <h5 className="text-title-3-semibold text-text-primary">Core Personality</h5>
        <p className="text-body-regular text-text-secondary">Your fundamental self-expression</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className={cx("flex size-10 shrink-0 items-center justify-center rounded-xl text-title-3-semibold", card.symbolClass)}>
                {card.symbol}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-caption-1-semibold text-text-secondary">{card.label.toUpperCase()}</p>
                <h6 className="text-title-3-semibold text-text-primary">{card.sign}</h6>
                <p className="text-caption-1-regular text-text-secondary">{card.detail}</p>
              </div>
              <Button
                variant="secondary"
                size="small"
                iconOnly
                leadingIcon={isLocked ? RiLockLine : RiEyeLine}
                aria-label={`View ${card.label} interpretation`}
                onClick={card.onOpen}
              />
            </div>
            {card.badge && (
              <div>
                <Chip color={card.badge.color} variant="caption">{card.badge.icon} {card.badge.label}</Chip>
              </div>
            )}
            <p className="text-body-regular text-text-primary">{card.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default CorePersonalitySection;
