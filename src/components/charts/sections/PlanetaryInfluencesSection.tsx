/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import { NatalChartData, formatAstrologicalDegree } from '../../../utils/natalChart';
import { getSignInterpretation, getComprehensivePlanetaryInterpretation, getPlanetaryDignity } from '../../../utils/astrologicalInterpretations';

interface PlanetaryInfluencesSectionProps {
  chartData: NatalChartData;
  openModal: (title: string, subtitle: string, text: string, icon: string, iconColor: string) => void;
}

const PlanetaryInfluencesSection: React.FC<PlanetaryInfluencesSectionProps> = ({
  chartData,
  openModal
}) => {
  const dignityBadges: Record<string, { label: string; color: string; backgroundColor: string; icon: string }> = {
    rulership: { label: 'Ruler', color: 'text-text-primary border-separator-border', backgroundColor: 'var(--color-brand-green-strong)', icon: '👑' },
    exaltation: { label: 'Exalted', color: 'text-text-primary border-separator-border', backgroundColor: 'var(--color-brand-lavender)', icon: '⚡' },
    detriment: { label: 'Detriment', color: 'text-text-primary border-separator-border', backgroundColor: 'var(--color-brand-yellow)', icon: '⚠️' },
    fall: { label: 'Fall', color: 'text-text-primary border-separator-border', backgroundColor: 'var(--color-brand-pink)', icon: '📉' }
  };

  const getFirstSentence = (text: string): string => {
    const match = text.match(/^[^.!?]*[.!?]/);
    return match ? match[0].trim() : text.substring(0, 80) + '...';
  };

  const planetIcons: Record<string, string> = {
    mercury: '☿',
    venus: '♀',
    mars: '♂',
    jupiter: '♃',
    saturn: '♄',
    uranus: '♅',
    neptune: '♆',
    pluto: '♇',
    // Additional celestial points
    lilith: '⚸',
    northNode: '☊',
    southNode: '☋',
    partOfFortune: '⊕'
  };

  const planetColors: Record<string, string> = {
    mercury: 'from-gray-400 to-slate-500',
    venus: 'from-green-400 to-emerald-500',
    mars: 'from-red-400 to-rose-500',
    jupiter: 'from-purple-400 to-violet-500',
    saturn: 'from-amber-400 to-yellow-500',
    uranus: 'from-cyan-400 to-blue-500',
    neptune: 'from-teal-400 to-cyan-500',
    pluto: 'from-indigo-400 to-purple-500',
    // Additional celestial points
    lilith: 'from-purple-500 to-purple-700',
    northNode: 'from-blue-500 to-blue-700',
    southNode: 'from-gray-500 to-gray-700',
    partOfFortune: 'from-yellow-500 to-amber-600'
  };

  if (!chartData?.planets) {
    return null;
  }

  return (
    <div className="pb-6">
      <div className="relative mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex size-8 items-center justify-center rounded-xl bg-text-primary sm:size-10">
              <span className="text-text-white text-sm sm:text-lg">🪐</span>
            </div>
            <div className="min-w-0 flex-1">
              <h5 className="text-title-3-semibold text-text-primary">
                Planetary Influences
              </h5>
              <p className=" text-xs sm:text-sm text-text-tertiary">How different areas of life are expressed</p>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-3">
        {chartData.planets
          .filter(planet => !['sun', 'moon'].includes(planet.name))
          .map((planet) => {
            const dignity = getPlanetaryDignity(planet.name, planet.sign);

            return (
              <div key={planet.name} className="bg-background-primary-default sm:border sm:border-border-button-default rounded-xl p-2 sm:p-4">
                {/* Clean vertical layout for mobile */}
                <div className="flex flex-col gap-2 sm:gap-0">
                  {/* Row 1: Planet icon and name */}
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-text-primary sm:size-7">
                      <span className="text-text-white text-xs sm:text-sm">{planetIcons[planet.name] || '●'}</span>
                    </div>
                    <div className="flex-1">
                      {/* Mobile: Vertical stack */}
                      <div className="sm:hidden">
                        <div className=" text-sm font-semibold text-text-primary capitalize">
                          {planet.name} in {planet.sign ? planet.sign.charAt(0).toUpperCase() + planet.sign.slice(1) : 'Unknown Sign'}
                          {planet.retrograde && <span className="text-text-error-primary ml-1 text-xs">R</span>}
                        </div>
                        <div className=" text-xs text-text-tertiary mt-0.5">
                          House {planet.house} • {formatAstrologicalDegree(planet.longitude)}
                        </div>
                        {dignity !== 'neutral' && dignityBadges[dignity] && (
                          <div className="mt-1">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption-1-medium border ${dignityBadges[dignity].color}`}
                              style={{ backgroundColor: dignityBadges[dignity].backgroundColor }}
                            >
                              <span>{dignityBadges[dignity].icon}</span>
                              <span>{dignityBadges[dignity].label}</span>
                            </span>
                          </div>
                        )}
                        {/* View more button indented with content */}
                        <div className="mt-2">
                          <button
                            onClick={() => {
                              const comprehensiveInterpretation = getComprehensivePlanetaryInterpretation(
                                planet.name,
                                planet.sign,
                                planet.house,
                                dignity
                              );

                              openModal(
                                `${planet.name.charAt(0).toUpperCase() + planet.name.slice(1)} in ${planet.sign ? planet.sign.charAt(0).toUpperCase() + planet.sign.slice(1) : 'Unknown'}`,
                                `${planet.house}th House • ${formatAstrologicalDegree(planet.longitude)}${planet.retrograde ? ' (Retrograde)' : ''}${dignity !== 'neutral' ? ` • ${dignityBadges[dignity].icon} ${dignityBadges[dignity].label}` : ''}`,
                                comprehensiveInterpretation,
                                planetIcons[planet.name] || '●',
                                planetColors[planet.name] || 'from-slate-400 to-gray-500'
                              );
                            }}
                            className="group relative inline-flex items-center gap-1 overflow-hidden rounded-xl border border-border-button-default bg-background-secondary-default px-3 py-1.5 transition-colors duration-200 hover:bg-text-primary"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-200/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                            <FontAwesomeIcon icon={faEye} className="relative text-text-primary group-hover:text-text-white text-xs group-hover:scale-110 transition-all duration-300" />
                            <span className="relative text-text-primary group-hover:text-text-white text-xs font-medium transition-colors duration-300">View more</span>
                          </button>
                        </div>
                      </div>

                      {/* Desktop: Horizontal layout */}
                      <div className="hidden sm:flex sm:items-center sm:justify-between">
                        <div>
                          <h6 className=" text-md font-semibold text-text-primary capitalize">
                            {planet.name} in {planet.sign ? planet.sign.charAt(0).toUpperCase() + planet.sign.slice(1) : 'Unknown Sign'}
                            {planet.retrograde && <span className="text-text-error-primary ml-1 text-xs">R</span>}
                          </h6>
                          <div className="flex items-center gap-2 mt-1">
                            <span className=" text-xs text-text-tertiary">
                              House {planet.house} • {formatAstrologicalDegree(planet.longitude)}
                            </span>
                            {dignity !== 'neutral' && dignityBadges[dignity] && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption-1-medium border ${dignityBadges[dignity].color}`}
                                style={{ backgroundColor: dignityBadges[dignity].backgroundColor }}
                              >
                                <span>{dignityBadges[dignity].icon}</span>
                                <span>{dignityBadges[dignity].label}</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            const comprehensiveInterpretation = getComprehensivePlanetaryInterpretation(
                              planet.name,
                              planet.sign,
                              planet.house,
                              dignity
                            );

                            openModal(
                              `${planet.name.charAt(0).toUpperCase() + planet.name.slice(1)} in ${planet.sign ? planet.sign.charAt(0).toUpperCase() + planet.sign.slice(1) : 'Unknown'}`,
                              `${planet.house}th House • ${formatAstrologicalDegree(planet.longitude)}${planet.retrograde ? ' (Retrograde)' : ''}${dignity !== 'neutral' ? ` • ${dignityBadges[dignity].icon} ${dignityBadges[dignity].label}` : ''}`,
                              comprehensiveInterpretation,
                              planetIcons[planet.name] || '●',
                              planetColors[planet.name] || 'from-slate-400 to-gray-500'
                            );
                          }}
                          className="group relative flex items-center gap-2 px-3 py-2 bg-black/10 hover:bg-text-primary transition-all duration-300 border border-separator-border overflow-hidden rounded-xl"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-200/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                          <FontAwesomeIcon icon={faEye} className="relative text-text-primary group-hover:text-text-white text-sm group-hover:scale-110 transition-all duration-300" />
                          <span className="relative text-text-primary group-hover:text-text-white text-sm font-medium transition-colors duration-300">View more</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <p className=" text-sm text-text-primary leading-relaxed mt-3">
                  {getFirstSentence(getSignInterpretation(planet.sign, planet.name))}
                </p>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default PlanetaryInfluencesSection;