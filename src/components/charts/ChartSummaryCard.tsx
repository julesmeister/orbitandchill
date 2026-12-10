/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { ChartMetadata } from '../../types/threads';
import { formatPlanetDisplay, formatHouseDisplay } from '../../utils/chartSharing';

interface ChartSummaryCardProps {
  chartType: 'natal' | 'horary' | 'event';
  metadata: ChartMetadata;
  isSelected?: boolean;
  isPreview?: boolean;
  onViewMore?: () => void;
}

export default function ChartSummaryCard({ 
  chartType, 
  metadata, 
  isSelected = false, 
  isPreview = false,
  onViewMore 
}: ChartSummaryCardProps) {
  
  const getChartTypeIcon = () => {
    switch (chartType) {
      case 'natal': return '🌟';
      case 'horary': return '🔮';
      case 'event': return '📅';
      default: return '📊';
    }
  };

  return (
    <div className={cx("overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default", isSelected && "ring-2 ring-accent-500")}>
      {/* Header */}
      <div className="border-b border-separator-border bg-background-secondary-default p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-title-1-medium">{getChartTypeIcon()}</span>
            <div>
              <h3 className="text-headline-medium text-text-primary">
                {metadata.chartTitle}
              </h3>
              <p className="text-body-regular text-text-secondary">
                {chartType === 'natal' ? 'Birth Chart Analysis' : 
                 chartType === 'horary' ? 'Divination Chart' : 
                 chartType === 'event' ? 'Event Chart' : 'Astrological Chart'}
              </p>
            </div>
          </div>
          {metadata.chartScore && (
            <div className="rounded-full bg-background-primary-default px-2 py-1 text-caption-1-semibold text-text-primary">
              {metadata.chartScore}%
            </div>
          )}
        </div>
      </div>

      {/* Chart Details */}
      <div className="p-4">
        {/* Birth Data (for natal charts) */}
        {chartType === 'natal' && metadata.birthData && (
          <div className="mb-4">
            <h4 className="mb-2 text-body-medium text-text-primary">Birth Information</h4>
            <div className="space-y-1 text-body-regular text-text-secondary">
              <p>📅 {new Date(metadata.birthData.dateOfBirth).toLocaleDateString()}</p>
              <p>🕐 {metadata.birthData.timeOfBirth}</p>
              <p>📍 {metadata.birthData.locationOfBirth}</p>
            </div>
          </div>
        )}

        {/* Event Data (for event charts) */}
        {chartType === 'event' && metadata.eventData && (
          <div className="mb-4">
            <h4 className="mb-2 text-body-medium text-text-primary">Event Information</h4>
            <div className="space-y-1 text-body-regular text-text-secondary">
              <p>📅 {metadata.eventData.eventTitle}</p>
              <p>🕐 {metadata.eventData.eventDate} at {metadata.eventData.eventTime}</p>
              {metadata.eventData.isOptimal && (
                <p className="text-state-success-text">⭐ Optimal timing ({metadata.eventData.optimalScore}%)</p>
              )}
            </div>
          </div>
        )}

        {/* Horary Data (for horary charts) */}
        {chartType === 'horary' && metadata.horaryData && (
          <div className="mb-4">
            <h4 className="mb-2 text-body-medium text-text-primary">Question</h4>
            <div className="space-y-1 text-body-regular text-text-secondary">
              <p>❓ "{metadata.horaryData.question}"</p>
              <p>📅 {new Date(metadata.horaryData.questionDate).toLocaleDateString()}</p>
              {metadata.horaryData.answer && (
                <p className="text-body-medium">💡 {metadata.horaryData.answer}</p>
              )}
              {metadata.horaryData.timing && (
                <p>⏰ {metadata.horaryData.timing}</p>
              )}
            </div>
          </div>
        )}

        {/* Planet Summary */}
        {metadata.planetSummary && metadata.planetSummary.length > 0 && (
          <div className="mb-4">
            <h4 className="mb-2 text-body-medium text-text-primary">Key Planetary Positions</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {metadata.planetSummary.slice(0, isPreview ? 4 : 8).map((planet, index) => (
                <div key={index} className="rounded-xl border border-separator-border bg-background-secondary-default p-2 text-caption-1-regular text-text-primary">
                  <span className="text-caption-1-semibold">{planet.planet}</span> in{' '}
                  <span className="text-caption-1-medium">{planet.sign}</span>{' '}
                  <span className="text-text-secondary">{planet.house}</span>
                  {planet.isRetrograde && <span className="text-text-error-primary"> ℞</span>}
                </div>
              ))}
            </div>
            {metadata.planetSummary.length > (isPreview ? 4 : 8) && (
              <p className="mt-2 text-caption-1-regular text-text-tertiary">
                +{metadata.planetSummary.length - (isPreview ? 4 : 8)} more planets
              </p>
            )}
          </div>
        )}

        {/* House Summary */}
        {metadata.houseSummary && metadata.houseSummary.length > 0 && !isPreview && (
          <div className="mb-4">
            <h4 className="mb-2 text-body-medium text-text-primary">House Occupancy</h4>
            <div className="space-y-1 text-caption-1-regular text-text-secondary">
              {metadata.houseSummary
                .filter(house => !house.isEmpty)
                .slice(0, 6)
                .map((house, index) => (
                  <div key={index} className="flex justify-between">
                    <span>{house.house}:</span>
                    <span className="text-caption-1-medium">{house.planets.join(', ')}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Major Aspects */}
        {metadata.majorAspects && metadata.majorAspects.length > 0 && !isPreview && (
          <div className="mb-4">
            <h4 className="mb-2 text-body-medium text-text-primary">Major Aspects</h4>
            <div className="flex flex-wrap gap-1">
              {metadata.majorAspects.slice(0, 6).map((aspect, index) => (
                <span 
                  key={index} 
                  className="rounded-full bg-background-secondary-default px-2 py-1 text-caption-1-medium text-text-secondary"
                >
                  {aspect}
                </span>
              ))}
            </div>
            {metadata.majorAspects.length > 6 && (
              <p className="mt-2 text-caption-1-regular text-text-tertiary">
                +{metadata.majorAspects.length - 6} more aspects
              </p>
            )}
          </div>
        )}

        {/* View More Button */}
        {isPreview && onViewMore && (
          <Button
            variant="secondary"
            size="small"
            className="w-full mt-4"
            onClick={onViewMore}
          >
            View Full Chart Details
          </Button>
        )}
      </div>
    </div>
  );
}