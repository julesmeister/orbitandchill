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

  const getHouseType = (num: number) =>
    [1, 4, 7, 10].includes(num) ? 'Angular' : [2, 5, 8, 11].includes(num) ? 'Succedent' : 'Cadent';

  return (
    <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex items-center gap-3 border-b border-separator-border p-4 sm:p-6">
        <div>
          <h5 className="text-title-3-semibold text-text-primary">Houses & Cusps</h5>
          <p className="text-body-regular text-text-tertiary">The twelve life areas and their ruling signs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 p-4 sm:p-6 md:grid-cols-2 lg:grid-cols-3">
        {chartData.houses.map((house, index) => {
          const houseNumber = index + 1;
          return (
            <div
              key={houseNumber}
              className="rounded-xl border border-border-button-default bg-background-secondary-default p-4"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default text-caption-1-semibold text-text-primary">
                  {houseNumber}
                </span>
                <span className="text-body-medium text-text-primary">
                  {houseNames[houseNumber]}
                </span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <span className="text-caption-1-medium text-text-tertiary">{getHouseType(houseNumber)}</span>
                <div className="text-end">
                  <div className="text-body-medium capitalize text-text-primary">
                    {house.sign}
                  </div>
                  <div className="text-caption-1-medium text-text-tertiary">
                    {formatAstrologicalDegree(house.cusp)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* House Legend */}
      <div className="border-t border-separator-border bg-background-secondary-default p-4 sm:p-6">
        <h6 className="mb-3 text-body-medium text-text-primary">Understanding the Houses</h6>
        <div className="grid grid-cols-1 gap-4 text-body-regular text-text-secondary md:grid-cols-2">
          <div>
            <p>
              <span className="text-body-medium text-text-primary">Angular Houses (1, 4, 7, 10):</span> Action-oriented, initiating energy
            </p>
          </div>
          <div>
            <p>
              <span className="text-body-medium text-text-primary">Succedent Houses (2, 5, 8, 11):</span> Stabilizing, sustaining energy
            </p>
          </div>
          <div>
            <p>
              <span className="text-body-medium text-text-primary">Cadent Houses (3, 6, 9, 12):</span> Adaptable, learning energy
            </p>
          </div>
          <div>
            <p>
              <span className="text-body-medium text-text-primary">Cusp:</span> The exact degree where each house begins
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HousesSection;