/* eslint-disable react-hooks/exhaustive-deps */
import { Button } from "@/components/base/buttons/button";
import { RiCalendarCheckLine, RiEyeLine, RiEyeOffLine, RiInformationLine, RiMapPinLine } from "@remixicon/react";
import React, { lazy, Suspense, useMemo } from 'react';
import NextImage from 'next/image';
import { useUserStore } from '../../store/userStore';
import { useChartTab, useChartPreferences } from '../../store/chartStore';
import { usePDFGeneration } from '../../hooks/usePDFGeneration';
import { getAvatarByIdentifier } from '../../utils/avatarUtils';
import ChartTabs from './ChartTabs';
import ChartActions from './ChartActions';
import { ComponentErrorBoundary } from '../ErrorBoundary';
import { convertChartSystem, ChartSystem } from '../../services/businessServices/chartSystemConverter';

// TEMPORARILY DISABLED LAZY LOADING TO FIX CHUNK ERROR
// const ChartInterpretation = lazy(() => import('../../app/chart/components/modules/ChartInterpretation'));
import ChartInterpretation from '../../app/chart/components/modules/ChartInterpretation';
import UnifiedAstrologicalChart from './UnifiedAstrologicalChart';
import TransitAspectsTab from './TransitAspectsTab';

const MatrixOfDestiny = lazy(() =>
  import('./MatrixOfDestiny').catch((err) => {
    console.error('Failed to load MatrixOfDestiny chunk:', err);
    // Return a fallback component
    return {
      default: () => (
        <div className="p-8 bg-background-primary-default border border-border-error-default rounded-2xl">
          <p className="text-text-error-primary">Failed to load Matrix of Destiny. Please refresh the page.</p>
        </div>
      )
    };
  })
);

// Loading skeleton for Matrix of Destiny
const MatrixLoadingSkeleton = () => (
  <div className="p-8 bg-background-primary-default">
    <div className="animate-pulse">
      <div className="h-8 bg-background-tertiary-default rounded w-1/3 mb-6"></div>
      <div className="aspect-square bg-background-tertiary-default rounded-lg mb-6 max-w-md mx-auto"></div>
      <div className="space-y-3">
        <div className="h-4 bg-background-tertiary-default rounded w-3/4"></div>
        <div className="h-4 bg-background-tertiary-default rounded w-1/2"></div>
        <div className="h-4 bg-background-tertiary-default rounded w-2/3"></div>
      </div>
    </div>
  </div>
);

interface NatalChartDisplayProps {
  svgContent: string;
  chartName?: string;
  birthData?: {
    dateOfBirth: string;
    timeOfBirth: string;
    locationOfBirth: string;
    coordinates?: { lat: string; lon: string };
  };
  chartData?: import('../../utils/natalChart').NatalChartData;
  personName?: string;
  personAvatar?: string;
  onDownload?: () => void;
  onShare?: () => void;
  isSharedView?: boolean;
}

const NatalChartDisplay: React.FC<NatalChartDisplayProps> = ({
  svgContent,
  chartName = 'Natal Chart',
  birthData,
  chartData,
  personName,
  personAvatar,
  onDownload,
  onShare,
  isSharedView = false
}) => {
  const { user } = useUserStore();
  const { activeTab, setActiveTab } = useChartTab();
  const { chartPreferences, updateChartPreferences } = useChartPreferences();
  const { generateChartPDF, isGenerating: isPDFGenerating } = usePDFGeneration();
  
  // Stabilize data references to prevent unnecessary remounts
  const stableBirthData = React.useMemo(() => birthData, [
    birthData?.dateOfBirth,
    birthData?.timeOfBirth, 
    birthData?.locationOfBirth,
    birthData?.coordinates?.lat,
    birthData?.coordinates?.lon
  ]);
  
  const stableChartData = chartData?.planets ? chartData : null;

  const birthYear = useMemo(() => {
    if (!birthData?.dateOfBirth) return undefined;
    const d = new Date(birthData.dateOfBirth);
    return isNaN(d.getTime()) ? undefined : d.getFullYear();
  }, [birthData?.dateOfBirth]);

  const convertedChartData = useMemo(() => {
    if (!stableChartData) return null;
    const system: ChartSystem = chartPreferences.chartSystem || 'placidus';
    if (system === 'placidus') return stableChartData;
    return convertChartSystem(stableChartData, system, birthYear);
  }, [stableChartData, chartPreferences.chartSystem, birthYear]);
  

  // Only set interpretation tab on initial load in development, not on every tab change
  React.useEffect(() => {
    if (process.env.NODE_ENV === 'development' && activeTab === 'chart' && !chartData) {
      setActiveTab('interpretation');
    }
  }, [chartData, setActiveTab]);
  const handleDownloadSVG = () => {
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${chartName.replace(/\s+/g, '_')}_natal_chart.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onDownload) onDownload();
  };

  const handleDownloadPNG = async () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = 800;
      canvas.height = 800;

      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${chartName.replace(/\s+/g, '_')}_natal_chart.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }
        }, 'image/png');
      };

      const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      img.src = svgUrl;
    } catch (error) {
      // Error downloading PNG
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const result = await generateChartPDF(chartName, personName || user?.username);
      
      if (!result.success) {
        alert(`Failed to generate PDF: ${result.error}`);
      }
      
      if (onDownload) onDownload();
    } catch (error) {
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <div 
      id={`natal-chart-display-${Date.now()}`}
      data-chart-container
      className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default"
    >
      {/* Header */}
      <div className="bg-background-secondary-default px-4 pt-6 sm:px-8 sm:pt-8">
        {/* Content */}
        <div className="relative z-10">
          <div className="mb-4 flex items-center gap-3">
            <div className="size-8 overflow-hidden rounded-full border border-separator-border bg-background-primary-default">
              <NextImage
                src={personAvatar || user?.preferredAvatar || user?.profilePictureUrl || getAvatarByIdentifier(personName || user?.username || 'Anonymous')}
                alt={`${personName || user?.username}'s avatar`}
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
            </div>
            <h3 className="text-title-1-semibold text-text-primary">
              {chartName}
            </h3>
          </div>

          {birthData && (
            <div className="mb-4 flex flex-col gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-4 text-text-secondary">
              <div className="flex items-center gap-2">
                <RiCalendarCheckLine aria-hidden="true" className="size-4 shrink-0 text-foreground-icon-secondary" />
                <span className="text-body-medium">
                  Born: {new Date(birthData.dateOfBirth).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })} at {birthData.timeOfBirth}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <RiMapPinLine aria-hidden="true" className="size-4 shrink-0 text-foreground-icon-secondary" />
                <span className="text-body-regular">Location: {birthData.locationOfBirth}</span>
              </div>
            </div>
          )}

          <ChartTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </div>

      {/* Content Display */}
      <div className="border-t border-separator-border">
        <div className="p-4 sm:p-6">
          {(() => {
            if (activeTab === 'chart') {
              return (
                <>
                  {/* Chart View Controls */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    {/* Chart System Selector */}
                    <div className="flex flex-wrap gap-1 rounded-xl border border-border-button-default p-1">
                      {(['placidus', 'draconian', 'vedic'] as ChartSystem[]).map((system) => (
                        <Button
                          variant={(chartPreferences.chartSystem || 'placidus') === system ? "primary" : "ghost"}
                          size="small"
                          key={system}
                          aria-pressed={(chartPreferences.chartSystem || 'placidus') === system}
                          onClick={() => updateChartPreferences({ chartSystem: system })}
                        >
                          {system === 'placidus' ? 'Tropical' : system === 'draconian' ? 'Draconian' : 'Vedic'}
                        </Button>
                      ))}
                    </div>

                    <Button
                      variant={chartPreferences.showCelestialPointAspects ? "primary" : "secondary"}
                      size="small"
                      leadingIcon={chartPreferences.showCelestialPointAspects ? RiEyeOffLine : RiEyeLine}
                      aria-pressed={chartPreferences.showCelestialPointAspects}
                      onClick={() => updateChartPreferences({
                        showCelestialPointAspects: !chartPreferences.showCelestialPointAspects
                      })}
                    >
                      {chartPreferences.showCelestialPointAspects ? 'Hide' : 'Show'} Celestial Point Aspects
                    </Button>
                  </div>

                  {/* Chart View with Unified Astrological Chart */}
                  <div className="flex justify-center mb-6">
                    <div
                      className="p-2 bg-transparent w-full max-w-none"
                      style={{
                        maxHeight: '90vh',
                      }}
                    >
                      {convertedChartData ? (
                        <UnifiedAstrologicalChart
                          chartData={convertedChartData}
                          chartType="natal"
                          showPlanetInfo={true}
                          showAspects={true}
                          showCelestialPointAspects={chartPreferences.showCelestialPointAspects}
                          showAngularMarkers={true}
                          showPlanetCircles={false}
                          className="w-full h-full"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-96 text-text-tertiary">
                          <p>Chart data not available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              );
            } else if (activeTab === 'interpretation') {
              return (
                // Interpretation View with Section Controls
                <div>
                  <Suspense fallback={
                    <div className="p-8 bg-background-primary-default">
                      <div className="animate-pulse">
                        <div className="h-8 bg-background-tertiary-default rounded w-1/3 mb-6"></div>
                        <div className="space-y-4">
                          <div className="h-4 bg-background-tertiary-default rounded w-3/4"></div>
                          <div className="h-4 bg-background-tertiary-default rounded w-1/2"></div>
                          <div className="h-4 bg-background-tertiary-default rounded w-2/3"></div>
                        </div>
                      </div>
                    </div>
                  }>
                    <ChartInterpretation chartData={stableChartData} />
                  </Suspense>
                </div>
              );
            } else if (activeTab === 'transits') {
              return (
                // Transit Effects View
                <div>
                  <TransitAspectsTab chartData={stableChartData || undefined} />
                </div>
              );
            } else if (activeTab === 'matrix-destiny') {
              return (
                // Matrix of Destiny View - Use event data for event charts
                <div>
                  {stableBirthData ? (
                    <ComponentErrorBoundary componentName="Matrix of Destiny">
                      <Suspense fallback={<MatrixLoadingSkeleton />}>
                        <MatrixOfDestiny
                          birthData={stableBirthData}
                          personName={personName}
                        />
                      </Suspense>
                    </ComponentErrorBoundary>
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-text-secondary">Birth data is required for Matrix of Destiny calculation.</p>
                    </div>
                  )}
                </div>
              );
            }
          })()}
          

          {/* Export & Share section commented out as requested */}
          {/* <ChartActions
            onDownloadSVG={handleDownloadSVG}
            onDownloadPNG={handleDownloadPNG}
            onDownloadPDF={handleDownloadPDF}
            onShare={onShare}
            isPDFGenerating={isPDFGenerating}
          /> */}
        </div>

        {/* Chart Info */}
        <div className="border-t border-separator-border bg-background-secondary-default px-6 py-4">
          <div className="flex items-center gap-2 text-body-regular text-text-secondary">
            <RiInformationLine aria-hidden="true" className="size-4 shrink-0 text-foreground-icon-secondary" />
            <span>Generated using astronomy-engine for professional-grade accuracy (±1 arcminute)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NatalChartDisplay;