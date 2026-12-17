/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { NatalChartData } from '../../../utils/natalChart';
import { getSignInterpretation } from '../../../utils/astrologicalInterpretations';
import { capitalizeFirst } from '../../../utils/stringHelpers';

interface CelestialPointsSectionProps {
  chartData: NatalChartData;
}

const CelestialPointsSection: React.FC<CelestialPointsSectionProps> = ({ chartData }) => {
  
  if (!chartData?.planets) {
    return null;
  }

  // Filter to show only celestial points (not traditional planets)
  // Since isPlanet might be undefined, we need to filter by name instead
  const traditionalPlanets = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  const celestialPoints = chartData.planets.filter(point => 
    point.name && !traditionalPlanets.includes(point.name.toLowerCase())
  );
  
  
  if (celestialPoints.length === 0) {
    return null;
  }

  const pointDescriptions: Record<string, { description: string; meaning: string }> = {
    lilith: {
      description: "Black Moon Lilith represents your shadow self, repressed desires, and hidden strengths.",
      meaning: "Shows where you need to embrace your authentic power and break free from societal expectations."
    },
    northNode: {
      description: "The North Node represents your soul's purpose and the qualities you're developing in this lifetime.",
      meaning: "This is your karmic direction - the path toward growth, fulfillment, and spiritual evolution."
    },
    southNode: {
      description: "The South Node represents past-life gifts and patterns you're moving away from.",
      meaning: "These are talents you already possess but shouldn't over-rely on - use them to support your North Node growth."
    },
    partOfFortune: {
      description: "The Part of Fortune shows where you can find joy, success, and material prosperity.",
      meaning: "This point reveals how to integrate your conscious will (Sun) with your emotional needs (Moon) through your identity (Ascendant)."
    }
  };

  const pointIcons: Record<string, string> = {
    lilith: '⚸',
    northNode: '☊',
    southNode: '☋',
    partOfFortune: '⊕'
  };

  const displayNames: Record<string, string> = {
    lilith: 'Black Moon Lilith',
    northNode: 'North Node',
    southNode: 'South Node',
    partOfFortune: 'Part of Fortune'
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex items-center border-b border-separator-border p-4 sm:p-6">
        <div className="flex-1 min-w-0">
          <h5 className="text-title-3-semibold text-text-primary">Celestial Points & Nodes</h5>
          <p className="text-body-regular text-text-secondary">Important astrological points beyond the planets</p>
        </div>
      </div>

      <div className="p-3 sm:p-6 space-y-4">
        {celestialPoints.map((point) => {
          const info = pointDescriptions[point.name];
          if (!info) return null;

          return (
            <div key={point.name} className="rounded-3xl border border-border-button-default bg-background-secondary-default p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-status-purple-background">
                    <span className="text-title-3-semibold text-status-purple-text">
                      {pointIcons[point.name] || '●'}
                    </span>
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4">
                    <div className="flex-1">
                      <h6 className="text-headline-medium text-text-primary">
                        {displayNames[point.name] || point.name}
                        {point.retrograde && <span className="ms-2 text-body-medium text-text-error-primary">R</span>}
                      </h6>
                      <div className="mt-1 text-body-regular text-text-secondary">
                        {point.longitude.toFixed(1)}° {capitalizeFirst(point.sign)} • House {point.house}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-3 space-y-2">
                    <p className="text-body-regular text-text-secondary">
                      <strong className="text-body-medium text-text-primary">What it represents:</strong> {info.description}
                    </p>
                    <p className="text-body-regular text-text-secondary">
                      <strong className="text-body-medium text-text-primary">In your chart:</strong> {info.meaning}
                    </p>
                    
                    {/* Dynamic interpretation based on sign */}
                    <div className="mt-3 rounded-xl border border-border-button-default bg-background-primary-default p-3">
                      <p className="text-body-medium text-text-primary">
                        {displayNames[point.name] || point.name} in {capitalizeFirst(point.sign)}:
                      </p>
                      <p className="mt-1 text-body-regular text-text-secondary">
                        {getSignInterpretation(point.sign, point.name)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-3">
          <p className="text-body-regular text-text-secondary">
            <strong className="text-body-medium text-text-primary">💡 Note:</strong> These celestial points provide additional layers of meaning to your chart. 
            While not planets themselves, they represent important mathematical points and calculated positions 
            that reveal deeper insights about your spiritual path, healing journey, and life purpose.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CelestialPointsSection;