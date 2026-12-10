import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { RiCloseLine, RiFilter3Line, RiLockLine, RiCircleLine, RiFlashlightLine, RiHeartLine } from "@remixicon/react";
import React, { useMemo } from 'react';


import { NatalChartData, ChartAspect } from '../../../utils/natalChart';
import { getFullAspectInfo } from '../../../utils/astrologicalInterpretations';
import { useAspectFilters, AspectCategory, AspectType } from '../../../store/chartStore';
import { InterpretationCard, InterpretationDescription } from "./InterpretationCard";

interface MajorAspectsSectionProps {
  id?: string;
  chartData: NatalChartData;
  shouldShowFeature: (feature: string, isPremium: boolean) => boolean;
  userIsPremium: boolean;
}

const MajorAspectsSection: React.FC<MajorAspectsSectionProps> = ({
  id,
  chartData,
  shouldShowFeature,
  userIsPremium
}) => {
  const {
    selectedCategory,
    selectedType,
    showFilters,
    setAspectCategory,
    setAspectType,
    toggleAspectFilters,
    clearAspectFilters,
    hasActiveFilters
  } = useAspectFilters();

  const aspectFilteringEnabled = shouldShowFeature('aspect-filtering', userIsPremium);

  const getAspectCategory = (aspect: ChartAspect): AspectCategory[] => {
    const categories: AspectCategory[] = [];
    const planets = [aspect.planet1.toLowerCase(), aspect.planet2.toLowerCase()];

    // Personality aspects (Sun, Moon, Mercury, Mars)
    if (planets.includes('sun') || planets.includes('moon') || planets.includes('mars')) {
      categories.push('personality');
    }

    // Relationship aspects (Venus, Moon, Mars, Lilith)
    if (planets.includes('venus') || (planets.includes('moon') && planets.includes('mars')) || planets.includes('lilith')) {
      categories.push('relationships');
    }

    // Money/resources aspects (Venus, Jupiter, Saturn, Part of Fortune)
    if (planets.includes('venus') || planets.includes('jupiter') || planets.includes('saturn') || planets.includes('partoffortune')) {
      categories.push('money');
    }

    // Career aspects (Mars, Jupiter, Saturn, Sun, North Node)
    if (planets.includes('mars') || planets.includes('jupiter') || planets.includes('saturn') || planets.includes('sun') || planets.includes('northnode')) {
      categories.push('career');
    }

    // Spirituality aspects (Neptune, Pluto, Jupiter, Nodes)
    if (planets.includes('neptune') || planets.includes('pluto') || planets.includes('jupiter') ||
        planets.includes('northnode') || planets.includes('southnode')) {
      categories.push('spirituality');
    }

    // Communication aspects (Mercury)
    if (planets.includes('mercury')) {
      categories.push('communication');
    }

    return categories;
  };

  const majorAspects = useMemo(() => {
    if (!chartData?.aspects) {
      return [];
    }
    return chartData.aspects.filter(a => ['conjunction', 'sextile', 'square', 'trine', 'opposition'].includes(a.aspect)) || [];
  }, [chartData?.aspects]);

  const filteredAspects = useMemo(() => {
    return majorAspects.filter(aspect => {
      const aspectInfo = getFullAspectInfo(aspect);
      const categories = getAspectCategory(aspect);

      // Filter by type
      if (selectedType !== 'all' && aspectInfo.type !== selectedType) {
        return false;
      }

      // Filter by category
      if (selectedCategory !== 'all' && !categories.includes(selectedCategory)) {
        return false;
      }

      return true;
    });
  }, [majorAspects, selectedCategory, selectedType]);

  const categoryOptions: { value: AspectCategory; label: string; icon: string }[] = [
    { value: 'all', label: 'All Areas', icon: '🌟' },
    { value: 'personality', label: 'Personality', icon: '👤' },
    { value: 'relationships', label: 'Relationships', icon: '💕' },
    { value: 'money', label: 'Money & Resources', icon: '💰' },
    { value: 'career', label: 'Career', icon: '🚀' },
    { value: 'spirituality', label: 'Spirituality', icon: '🔮' },
    { value: 'communication', label: 'Communication', icon: '💬' },
  ];

  // Calculate counts for each aspect type
  const aspectCounts = useMemo(() => {
    const counts = {
      all: majorAspects.length,
      harmonious: 0,
      challenging: 0,
      neutral: 0
    };
    
    majorAspects.forEach(aspect => {
      const aspectInfo = getFullAspectInfo(aspect);
      counts[aspectInfo.type]++;
    });
    
    return counts;
  }, [majorAspects]);

  const typeOptions: { value: AspectType; label: string; count: number }[] = [
    { value: 'all', label: 'All Types', count: aspectCounts.all },
    { value: 'harmonious', label: 'Harmonious', count: aspectCounts.harmonious },
    { value: 'challenging', label: 'Challenging', count: aspectCounts.challenging },
    { value: 'neutral', label: 'Neutral', count: aspectCounts.neutral },
  ];

  if (!chartData?.aspects || majorAspects.length === 0) {
    return null;
  }

  return (
    <div id={id} className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      {/* Mobile-first header */}
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex-1 min-w-0">
              <h5 className="text-title-3-semibold text-text-primary">Major Aspects</h5>
              <p className="text-body-regular text-text-secondary">
                Showing {filteredAspects.length} of {majorAspects.length} aspects
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Premium Filter Button or Locked State */}
            {aspectFilteringEnabled ? (
              <Button
                variant={showFilters || hasActiveFilters ? "primary" : "ghost"}
                size="small"
                leadingIcon={RiFilter3Line}
                onClick={toggleAspectFilters}
              >
                <span className="hidden sm:inline">Filter Aspects</span>
                <span className="sm:hidden">Filter</span>
                {hasActiveFilters && (
                <div className="flex items-center gap-1">
                <span className="text-xs">•</span>
                <span className="text-xs font-semibold bg-background-primary-default text-text-primary px-1 sm:px-1.5 py-0.5 border border-separator-border rounded-full">
                {[selectedCategory !== 'all' ? 1 : 0, selectedType !== 'all' ? 1 : 0].filter(Boolean).length}
                </span>
                </div>
                )}
              </Button>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium border border-separator-border bg-background-secondary-default text-text-tertiary rounded-xl">
                <RiLockLine className="text-xs sm:text-sm size-[1em]" />
                <span className="hidden sm:inline">Premium Filtering</span>
                <span className="sm:hidden">Premium</span>
                <Chip color="purple" variant="caption">PRO</Chip>
              </div>
            )}
            
            {aspectFilteringEnabled && hasActiveFilters && (
              <Button
                variant="secondary"
                size="small"
                leadingIcon={RiCloseLine}
                onClick={clearAspectFilters}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Filter System - Only show if feature is available */}
      {shouldShowFeature('aspect-filtering', userIsPremium) && showFilters && (
        <div className="animate-in slide-in-from-top-2 duration-200">
          <div className="bg-background-primary-default sm:border-t sm:border-separator-border p-2 sm:p-4">
            <div className="space-y-3 sm:space-y-4">
              {/* Life Areas */}
              <div>
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <div className="w-1.5 h-1.5 bg-text-primary"></div>
                  <span className=" text-xs sm:text-sm font-medium text-text-primary">Life Areas</span>
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {categoryOptions.map((option) => (
                    <Button
                      variant={selectedCategory === option.value ? "primary" : "ghost"}
                      size="small"
                      key={option.value}
                      onClick={() => setAspectCategory(option.value)}
                    >
                      <div className="flex items-center gap-1 sm:gap-2 justify-center sm:justify-start">
                      <span className="text-xs sm:text-sm">{option.icon}</span>
                      <span className="truncate">{option.label}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-text-primary"></div>

              {/* Aspect Types */}
              <div>
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <div className="w-1.5 h-1.5 bg-text-primary"></div>
                  <span className=" text-xs sm:text-sm font-medium text-text-primary">Energy Types</span>
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  {typeOptions.map((option) => (
                    <Button
                      variant={selectedType === option.value ? "primary" : "ghost"}
                      size="small"
                      key={option.value}
                      onClick={() => setAspectType(option.value)}
                    >
                      {selectedType === option.value && (
                      <div className="w-1.5 h-1.5 bg-background-primary-default"></div>
                      )}
                      <span className="truncate">{option.label}</span>
                      <span className={`ml-1 px-1.5 py-0.5 text-xs font-semibold border border-current ${selectedType === option.value
                      ? 'bg-background-primary-default text-text-primary'
                      : 'bg-background-secondary-default text-text-secondary'
                      }`}>
                      {option.count}
                      </span>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Aspects List */}
      {filteredAspects.length > 0 ? (
        <div className="border-t border-separator-border p-4 sm:p-6">
          <div className="grid gap-3">
            {filteredAspects.map((aspect, index) => {
              const aspectInfo = getFullAspectInfo(aspect);
              const getIconComponent = () => {
                switch (aspectInfo.type) {
                  case 'harmonious':
                    return RiHeartLine;
                  case 'challenging':
                    return RiFlashlightLine;
                  default:
                    return RiCircleLine;
                }
              };

              return (
                <InterpretationCard key={index}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-primary-default">
                        {(() => { const AspectIcon = getIconComponent(); return <AspectIcon aria-hidden="true" className="size-4 text-foreground-icon-secondary" />; })()}
                      </div>
                      <span className="text-body-medium capitalize text-text-primary">
                        {aspect.planet1} {aspect.aspect} {aspect.planet2}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <Chip color={aspectInfo.type === 'harmonious' ? 'lime' : aspectInfo.type === 'challenging' ? 'rose' : 'soft'} variant="caption">
                        {aspectInfo.type}
                      </Chip>
                      <span className="text-caption-1-regular text-text-secondary">
                        {aspect.orb.toFixed(1)}° orb
                      </span>
                    </div>
                  </div>
                  <InterpretationDescription>
                    {aspectInfo.interpretation}
                  </InterpretationDescription>
                </InterpretationCard>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-4 sm:py-8 sm:border-t sm:border-separator-border px-2 sm:px-3">
          <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-background-secondary-default">
            <RiFilter3Line aria-hidden="true" className="size-5 text-foreground-icon-secondary" />
          </div>
          <p className="mb-1 text-body-medium text-text-primary">No aspects match your filters</p>
          <p className="text-body-regular text-text-secondary">Try adjusting your filter criteria or clear all filters</p>
        </div>
      )}
    </div>
  );
};

export default MajorAspectsSection;