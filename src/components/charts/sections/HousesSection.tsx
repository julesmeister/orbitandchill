/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { NatalChartData, formatAstrologicalDegree } from '../../../utils/natalChart';

interface HousesSectionProps {
  chartData: NatalChartData;
}

const HousesSection: React.FC<HousesSectionProps> = ({ chartData }) => {
  if (!chartData?.houses) {
    return null;
  }

  const houseNames: Record<number, string> = {
    1: 'Self & Identity',
    2: 'Values & Possessions',
    3: 'Communication & Learning',
    4: 'Home & Family',
    5: 'Creativity & Romance',
    6: 'Work & Health',
    7: 'Partnerships & Marriage',
    8: 'Transformation & Shared Resources',
    9: 'Philosophy & Higher Learning',
    10: 'Career & Reputation',
    11: 'Friendships & Hopes',
    12: 'Spirituality & Subconscious'
  };

  // Color scheme for different house types using Synapsas colors
  const getHouseColors = (num: number) => {
    if ([1, 4, 7, 10].includes(num)) {
      // Angular houses - Synapsas purple
      return '#ff91e9';
    } else if ([2, 5, 8, 11].includes(num)) {
      // Succedent houses - Synapsas blue
      return '#6bdbff';
    } else {
      // Cadent houses - Synapsas yellow
      return '#f2e356';
    }
  };

  return (
    <div className="bg-background-primary-default sm:border sm:border-separator-border">
      <div className="flex items-center p-3 sm:p-6 sm:border-b sm:border-separator-border">
        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-text-primary flex items-center justify-center mr-2 sm:mr-3">
          <span className="text-text-white text-lg">🏠</span>
        </div>
        <div>
          <h5 className=" text-base sm:text-lg font-bold text-text-primary">Houses & Cusps</h5>
          <p className=" text-xs sm:text-sm text-text-tertiary">The twelve life areas and their ruling signs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 sm:border sm:border-separator-border">
        {chartData.houses.map((house, index) => {
          const houseNumber = index + 1;
          const backgroundColor = getHouseColors(houseNumber);
          const isRightEdge = (index % 3 === 2);
          const isBottomEdge = (index >= chartData.houses.length - 3);

          return (
            <div
              key={houseNumber}
              className={`p-2 sm:p-4 hover:bg-opacity-80 transition-colors ${!isRightEdge ? 'lg:border-r' : ''
                } ${!isBottomEdge ? 'sm:border-b' : ''
                } sm:border-separator-border`}
              style={{ backgroundColor }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 bg-text-primary text-text-white flex items-center justify-center text-xs font-bold">
                    {houseNumber}
                  </span>
                  <span className=" text-sm font-semibold text-text-primary">
                    {houseNames[houseNumber]}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className=" text-sm font-bold capitalize text-text-primary">
                  {house.sign}
                </div>
                <div className=" text-xs text-text-tertiary font-medium">
                  {formatAstrologicalDegree(house.cusp)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* House Legend */}
      <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-background-secondary-default sm:border-t sm:border-separator-border">
        <h6 className=" text-sm font-semibold text-text-primary mb-3">Understanding the Houses</h6>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4" style={{ backgroundColor: 'var(--color-brand-pink)' }}></div>
            <p className=" text-text-primary">
              <span className="font-medium">Angular Houses (1, 4, 7, 10):</span> Action-oriented, initiating energy
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4" style={{ backgroundColor: 'var(--color-brand-sky)' }}></div>
            <p className=" text-text-primary">
              <span className="font-medium">Succedent Houses (2, 5, 8, 11):</span> Stabilizing, sustaining energy
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4" style={{ backgroundColor: 'var(--color-brand-yellow)' }}></div>
            <p className=" text-text-primary">
              <span className="font-medium">Cadent Houses (3, 6, 9, 12):</span> Adaptable, learning energy
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-text-primary"></div>
            <p className=" text-text-primary">
              <span className="font-medium">Cusp:</span> The exact degree where each house begins
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HousesSection;