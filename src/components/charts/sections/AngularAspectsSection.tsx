/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { RiEyeLine } from "@remixicon/react";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { angleAspectCombinations } from "@/utils/astrological/angleAspects";
import type { NatalChartData } from "@/types/astrology";
import { InterpretationCard, InterpretationDescription } from "./InterpretationCard";

interface AngularAspectsSectionProps {
  chartData: NatalChartData;
  openModal?: (title: string, subtitle: string, text: string, icon: string, iconColor: string) => void;
  isFeaturePremium?: (feature: string) => boolean;
  userIsPremium?: boolean;
  shouldShowFeature?: (feature: string, isPremium: boolean) => boolean;
}

const AngularAspectsSection: React.FC<AngularAspectsSectionProps> = ({
  chartData,
  openModal
}) => {
  // Extract angle positions from chart data
  const ascendant = chartData.ascendant;
  const midheaven = chartData.midheaven;
  const descendant = (ascendant + 180) % 360;
  const ic = (midheaven + 180) % 360;

  // Find Vertex from planets array (it's calculated as a celestial point)
  const vertexPlanet = chartData.planets.find(p => p.name.toLowerCase() === 'vertex');
  const vertex = vertexPlanet?.longitude || 0;

  const angles = [
    { name: 'ascendant', label: 'Ascendant (AC)', longitude: ascendant, symbol: 'AC', description: 'Self-identity, persona' },
    { name: 'midheaven', label: 'Midheaven (MC)', longitude: midheaven, symbol: 'MC', description: 'Career, public image' },
    { name: 'descendant', label: 'Descendant (DC)', longitude: descendant, symbol: 'DC', description: 'Relationships, partnerships' },
    { name: 'ic', label: 'Imum Coeli (IC)', longitude: ic, symbol: 'IC', description: 'Home, roots, foundation' },
    { name: 'vertex', label: 'Vertex (Vx)', longitude: vertex, symbol: 'Vx', description: 'Fated encounters, destiny' }
  ];

  // Calculate aspects between planets and angles
  const calculateAngleAspects = () => {
    const aspects: Array<{
      planet: string;
      angle: string;
      angleLabel: string;
      aspect: string;
      orb: number;
      interpretation: string;
    }> = [];

    const planets = chartData.planets.filter(p =>
      ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']
        .includes(p.name.toLowerCase())
    );

    const aspectTypes = [
      { name: 'conjunction', angle: 0, orb: 8 },
      { name: 'sextile', angle: 60, orb: 6 },
      { name: 'square', angle: 90, orb: 8 },
      { name: 'trine', angle: 120, orb: 8 },
      { name: 'opposition', angle: 180, orb: 8 },
      { name: 'quincunx', angle: 150, orb: 3 }
    ];

    planets.forEach(planet => {
      angles.forEach(angle => {
        aspectTypes.forEach(aspectType => {
          let diff = Math.abs(planet.longitude - angle.longitude);
          if (diff > 180) diff = 360 - diff;

          const orb = Math.abs(diff - aspectType.angle);

          if (orb <= aspectType.orb) {
            // Get interpretation from angleAspectCombinations
            const planetKey = planet.name.toLowerCase();
            const angleKey = angle.name.toLowerCase();
            const aspectKey = aspectType.name;

            const interpretation = angleAspectCombinations[planetKey]?.[angleKey]?.[aspectKey] ||
              `${planet.name} ${aspectType.name} ${angle.label}`;

            aspects.push({
              planet: planet.name,
              angle: angle.name,
              angleLabel: angle.label,
              aspect: aspectType.name,
              orb: Math.round(orb * 10) / 10,
              interpretation
            });
          }
        });
      });
    });

    return aspects.sort((a, b) => a.orb - b.orb);
  };

  const angularAspects = calculateAngleAspects();

  const getAspectColor = (aspect: string): ChipColor => {
    const colors: Record<string, ChipColor> = {
      conjunction: 'neutral',
      sextile: 'blue',
      square: 'rose',
      trine: 'lime',
      opposition: 'purple',
      quincunx: 'orange'
    };
    return colors[aspect] || 'soft';
  };

  const formatPlanetName = (name: string) => {
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const formatAspectName = (name: string) => {
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex items-center border-b border-separator-border p-4 sm:p-6">
        <div>
          <h3 className="text-title-3-semibold text-text-primary">
            Angular Aspects
          </h3>
          <p className="text-body-regular text-text-secondary">
            Planets aspecting the angles (AC, MC, DC, IC, Vertex)
          </p>
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:p-6">
        {angularAspects.length === 0 ? (
          <p className="text-body-regular text-text-secondary">No significant angular aspects found in your chart.</p>
        ) : (
          angularAspects.map((item, index) => {
            const title = `${formatPlanetName(item.planet)} ${formatAspectName(item.aspect)} ${item.angleLabel}`;
            const normalize = (text: string) => text.trim().replace(/\s+/g, " ").toLowerCase();
            const hasInterpretation = Boolean(item.interpretation.trim()) && normalize(item.interpretation) !== normalize(title);

            return (
              <InterpretationCard key={index}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-body-medium text-text-primary">
                    {title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip color={getAspectColor(item.aspect)} variant="caption">{formatAspectName(item.aspect)}</Chip>
                    <span className="text-caption-1-regular text-text-secondary">{item.orb}° orb</span>
                  </div>
                </div>
                {hasInterpretation && (
                  <InterpretationDescription preview={Boolean(openModal)}>{item.interpretation}</InterpretationDescription>
                )}
                {hasInterpretation && openModal && (
                  <div>
                    <Button
                      variant="secondary"
                      size="small"
                      leadingIcon={RiEyeLine}
                      aria-label={`View interpretation for ${title}`}
                      onClick={() => openModal(
                        title,
                        `Orb: ${item.orb}°`,
                        item.interpretation,
                        '✨',
                        'from-purple-400 to-blue-500'
                      )}
                    >
                      View interpretation
                    </Button>
                  </div>
                )}
              </InterpretationCard>
            );
          })
        )}
      </div>
    </section>
  );
};

export default React.memo(AngularAspectsSection);
