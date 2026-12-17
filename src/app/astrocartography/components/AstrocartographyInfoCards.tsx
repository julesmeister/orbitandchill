/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiGitMergeLine, RiMapPinLine, RiRouteLine, RiSparklingLine } from "@remixicon/react";

interface AstrocartographyInfoCardsProps {
  hasAstroData: boolean;
  visiblePlanets?: string[];
  parans?: unknown[];
  selectedCountry: string | null;
}

export default function AstrocartographyInfoCards({
  hasAstroData,
  visiblePlanets,
  parans,
  selectedCountry,
}: AstrocartographyInfoCardsProps) {
  const cards = [
    {
      title: "Planetary lines",
      icon: RiSparklingLine,
      description: hasAstroData
        ? `${visiblePlanets?.length ?? 0} planets selected. Colored lines show where their influence is strongest.`
        : "Generate a natal chart to see your planetary lines.",
    },
    {
      title: "Parans",
      icon: RiGitMergeLine,
      description: parans?.length
        ? `${parans.length} intersections combine planetary influences within 75 miles.`
        : "Intersections combine the influences of planetary lines.",
    },
    {
      title: "Location insights",
      icon: RiMapPinLine,
      description: selectedCountry
        ? `${selectedCountry} selected. Explore nearby lines and parans.`
        : "Select a country to explore its planetary influences.",
    },
    {
      title: "Relocation charts",
      icon: RiRouteLine,
      description: "See how your birth chart changes in another location.",
    },
  ];

  return (
    <section aria-label="About the map" className="px-6 pb-6 md:px-12 lg:px-20">
      <div className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ title, icon: Icon, description }) => (
          <div key={title} className="rounded-2xl border border-border-button-default bg-background-primary-default p-4">
            <h2 className="flex items-center gap-2 text-body-2-semibold text-text-primary">
              <Icon aria-hidden="true" className="size-4 shrink-0 text-foreground-icon-secondary" />
              {title}
            </h2>
            <p className="mt-1 text-caption-1-regular text-text-secondary">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
