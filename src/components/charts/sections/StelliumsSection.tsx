/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useMemo } from 'react';
import { NatalChartData } from '../../../utils/natalChart';
import { PLANET_MEANINGS, SIGN_MEANINGS, HOUSE_MEANINGS } from '../../../utils/astrocartographyInterpretations';

interface StelliumsSectionProps {
  chartData: NatalChartData;
}

type Stellium = {
  type: 'sign';
  sign: string;
  planets: NatalChartData['planets'];
} | {
  type: 'house';
  house: number;
  planets: NatalChartData['planets'];
};

const StelliumsSection: React.FC<StelliumsSectionProps> = ({ chartData }) => {
  // Stellium detection
  const stelliums = useMemo(() => {
    if (!chartData?.planets) {
      return { signStelliums: [], houseStelliums: [] };
    }

    const signGroups: Record<string, typeof chartData.planets> = {};
    const houseGroups: Record<string, typeof chartData.planets> = {};

    // Group planets by sign and house
    chartData.planets.forEach(planet => {
      if (!signGroups[planet.sign]) signGroups[planet.sign] = [];
      if (!houseGroups[planet.house]) houseGroups[planet.house] = [];
      
      signGroups[planet.sign].push(planet);
      houseGroups[planet.house].push(planet);
    });

    // Find stelliums (3+ planets in same sign/house)
    const signStelliums = Object.entries(signGroups)
      .filter(([_, planets]) => planets.length >= 3)
      .map(([sign, planets]) => ({ sign, planets, type: 'sign' as const }));

    const houseStelliums = Object.entries(houseGroups)
      .filter(([_, planets]) => planets.length >= 3)
      .map(([house, planets]) => ({ house: parseInt(house), planets, type: 'house' as const }));

    return { signStelliums, houseStelliums };
  }, [chartData]);

  const getStelliumInterpretation = (stellium: Stellium) => {
    if (stellium.type === 'sign') {
      const sign = stellium.sign;
      const planetNames = stellium.planets.map(p => p.name).join(', ');
      
      // Get the primary planet's essence for more dynamic interpretation
      const primaryPlanet = stellium.planets[0];
      const planetInfo = PLANET_MEANINGS[primaryPlanet.name as keyof typeof PLANET_MEANINGS];
      const planetKeywords = planetInfo?.keywords.slice(0, 3).join(', ') || 'concentrated energy';
      
      return `This powerful stellium concentrates ${stellium.planets.length} planets in ${sign ? sign.charAt(0).toUpperCase() + sign.slice(1) : 'Unknown'} (${planetNames}), amplifying themes of ${planetKeywords}. You have ${SIGN_MEANINGS[sign as keyof typeof SIGN_MEANINGS] || 'concentrated energy in this sign'}, making ${sign} a dominant force in your personality and life expression.`;
    } else {
      const house = stellium.house;
      const planetNames = stellium.planets.map(p => p.name).join(', ');
      
      // Get combined planetary themes
      const planetThemes = stellium.planets
        .map(p => PLANET_MEANINGS[p.name as keyof typeof PLANET_MEANINGS]?.keywords[0])
        .filter(Boolean)
        .slice(0, 3)
        .join(', ');
      
      return `This ${stellium.planets.length}-planet stellium in the ${house}th house (${planetNames}) creates intense focus on ${planetThemes}. You have ${HOUSE_MEANINGS[house as keyof typeof HOUSE_MEANINGS] || 'concentrated energy in this life area'}, indicating that these themes will be especially prominent throughout your life journey.`;
    }
  };

  if (!stelliums || !stelliums.signStelliums || !stelliums.houseStelliums || 
      (stelliums.signStelliums.length === 0 && stelliums.houseStelliums.length === 0)) {
    return null;
  }

  const planetIcons: Record<string, string> = {
    sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂',
    jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇'
  };

  const houseNames: Record<number, string> = {
    1: 'Self & Identity', 2: 'Values & Possessions', 3: 'Communication & Learning',
    4: 'Home & Family', 5: 'Creativity & Romance', 6: 'Work & Health',
    7: 'Partnerships & Marriage', 8: 'Transformation & Shared Resources',
    9: 'Philosophy & Higher Learning', 10: 'Career & Reputation',
    11: 'Friendships & Hopes', 12: 'Spirituality & Subconscious'
  };

  return (
    <div className="pb-6">
      <div className="relative mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="min-w-0 flex-1">
              <h5 className="text-title-3-semibold text-text-primary">
                Stelliums
              </h5>
              <p className="text-body-regular text-text-tertiary">Concentrated planetary energy patterns</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Sign Stelliums */}
        {stelliums?.signStelliums?.map((stellium) => (
          <div key={`sign-${stellium.sign}`} className="rounded-3xl border border-border-button-default bg-background-secondary-default p-4 sm:p-5">
            <div className="flex items-center mb-4">
              <div className="flex-1 min-w-0">
                <h6 className="text-headline-medium text-text-primary">
                  {stellium.sign ? stellium.sign.charAt(0).toUpperCase() + stellium.sign.slice(1) : 'Unknown'} Stellium
                </h6>
                <p className="text-body-regular text-text-secondary">
                  {stellium.planets.length} planets concentrated in {stellium.sign}
                </p>
              </div>
            </div>

            {/* Planet Icons */}
            <div className="mb-4">
              <span className="mb-2 block text-body-medium text-text-secondary">Planets:</span>
              <div className="flex flex-wrap items-center gap-2">
                {stellium.planets.map(planet => (
                  <div key={planet.name} className="flex items-center gap-1 rounded-full bg-background-primary-default px-2 py-1">
                    <span className="text-caption-1-medium text-text-primary">
                      {planetIcons[planet.name] || '●'}
                    </span>
                    <span className="text-caption-1-medium capitalize text-text-secondary">
                      {planet.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-body-regular text-text-secondary">
              {getStelliumInterpretation(stellium)}
            </p>
          </div>
        ))}

        {/* House Stelliums */}
        {stelliums?.houseStelliums?.map((stellium) => (
          <div key={`house-${stellium.house}`} className="rounded-3xl border border-border-button-default bg-background-secondary-default p-4 sm:p-5">
            <div className="flex items-center mb-4">
              <div className="flex-1 min-w-0">
                <h6 className="text-headline-medium text-text-primary">
                  {stellium.house}th House Stellium
                </h6>
                <p className="text-body-regular text-text-secondary">
                  {stellium.planets.length} planets in {houseNames[stellium.house]}
                </p>
              </div>
            </div>

            {/* Planet Icons */}
            <div className="mb-4">
              <span className="mb-2 block text-body-medium text-text-secondary">Planets:</span>
              <div className="flex flex-wrap items-center gap-2">
                {stellium.planets.map(planet => (
                  <div key={planet.name} className="flex items-center gap-1 rounded-full bg-background-primary-default px-2 py-1">
                    <span className="text-caption-1-medium text-text-primary">
                      {planetIcons[planet.name] || '●'}
                    </span>
                    <span className="text-caption-1-medium capitalize text-text-secondary">
                      {planet.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-body-regular text-text-secondary">
              {getStelliumInterpretation(stellium)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StelliumsSection;