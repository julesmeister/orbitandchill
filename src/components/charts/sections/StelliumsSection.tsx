/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useMemo } from 'react';
import { Chip } from '@/components/base/badges/chip';
import { RiHome4Line, RiSparkling2Line } from '@remixicon/react';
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
      
      return `This ${stellium.planets.length}-planet stellium in house ${house} (${planetNames}) creates intense focus on ${planetThemes}. You have ${HOUSE_MEANINGS[house as keyof typeof HOUSE_MEANINGS] || 'concentrated energy in this life area'}, indicating that these themes will be especially prominent throughout your life journey.`;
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
    <section className="flex flex-col gap-5 pb-6">
      <div className="flex flex-col gap-1">
        <h5 className="text-title-3-semibold text-text-primary">Stelliums</h5>
        <p className="text-body-regular text-text-secondary">Concentrated planetary energy patterns</p>
      </div>

      <div className="grid gap-4">
        {[...stelliums.signStelliums, ...stelliums.houseStelliums].map((stellium) => {
          const isSign = stellium.type === 'sign';
          const Icon = isSign ? RiSparkling2Line : RiHome4Line;
          const title = isSign
            ? `${stellium.sign ? stellium.sign.charAt(0).toUpperCase() + stellium.sign.slice(1) : 'Unknown'} Stellium`
            : `House ${stellium.house} Stellium`;
          const description = isSign
            ? `Concentrated in ${stellium.sign}`
            : houseNames[stellium.house];

          return (
            <article key={isSign ? `sign-${stellium.sign}` : `house-${stellium.house}`} className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
              <div className="flex flex-wrap items-start gap-3 border-b border-separator-border bg-background-secondary-default p-4 sm:p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-primary-default text-foreground-icon-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h6 className="text-title-3-semibold text-text-primary">{title}</h6>
                  <p className="text-body-regular text-text-secondary">{description}</p>
                </div>
                <Chip color={isSign ? 'purple' : 'cyan'} variant="caption">{stellium.planets.length} planets</Chip>
              </div>
              <div className="flex flex-col gap-4 p-4 sm:p-5">
                <div className="flex flex-col gap-2">
                  <span className="text-caption-1-semibold text-text-secondary">PLANETS</span>
                  <div className="flex flex-wrap gap-2">
                    {stellium.planets.map(planet => (
                      <Chip key={planet.name} color="gray" variant="caption" className="gap-1.5 capitalize">
                        <span aria-hidden="true">{planetIcons[planet.name] || '●'}</span>
                        {planet.name}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-caption-1-semibold text-text-secondary">WHAT IT MEANS</span>
                  <p className="text-body-regular text-text-primary">{getStelliumInterpretation(stellium)}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default StelliumsSection;