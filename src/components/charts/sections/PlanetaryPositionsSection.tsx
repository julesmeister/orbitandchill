/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { NatalChartData } from '../../../utils/natalChart';

interface PlanetaryPositionsSectionProps {
  chartData: NatalChartData;
}

const PlanetaryPositionsSection: React.FC<PlanetaryPositionsSectionProps> = ({ chartData }) => {
  if (!chartData?.planets) {
    return null;
  }

  const planetIcons: Record<string, string> = {
    sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂',
    jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇',
    // Additional celestial points
    lilith: '⚸',       // Black Moon Lilith
    northNode: '☊',    // North Node
    southNode: '☋',    // South Node
    partOfFortune: '⊕' // Part of Fortune
  };

  const planetDisplayNames: Record<string, string> = {
    sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars',
    jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto',
    lilith: 'Lilith', northNode: 'North Node', southNode: 'South Node',
    partOfFortune: 'Part of Fortune'
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="border-b border-separator-border p-4 sm:p-6">
        <h5 className="text-title-3-semibold text-text-primary">Planetary Positions & Points</h5>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
        {chartData.planets.map((planet) => (
          <div key={planet.name} className="flex items-center justify-between gap-3 rounded-xl border border-border-button-default bg-background-secondary-default p-3">
            <div className="flex min-w-0 items-center gap-3">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background-primary-default text-headline-medium text-text-primary">
                {planetIcons[planet.name] || '●'}
              </span>
              <div className="min-w-0">
                <span className="text-body-medium text-text-primary">{planetDisplayNames[planet.name] || planet.name}</span>
                {planet.retrograde && <span className="ms-1 text-caption-1-semibold text-text-error-primary">℞</span>}
              </div>
            </div>
            <div className="text-end">
              <div className="text-body-medium capitalize text-text-primary">{planet.sign || 'Unknown'}</div>
              <div className="text-caption-1-regular text-text-secondary">House {planet.house}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlanetaryPositionsSection;