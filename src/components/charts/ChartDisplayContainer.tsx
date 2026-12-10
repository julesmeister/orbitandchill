/* eslint-disable @typescript-eslint/no-unused-vars */

import NatalChartDisplay from './NatalChartDisplay';
import ChartQuickActions from './ChartQuickActions';
import BirthDataSummary from './BirthDataSummary';
import InterpretationSidebar from './InterpretationSidebar';
import type { Person } from '@/types/people';

interface BirthData {
  dateOfBirth: string;
  timeOfBirth: string;
  locationOfBirth: string;
  coordinates: { lat: string; lon: string; };
}

interface CachedChart {
  id: string;
  svg: string;
  metadata?: {
    name?: string;
    chartData?: any;
    timeZone?: string;
    utcOffset?: number;
  };
}

interface PersonToShow {
  name: string;
}

interface ChartDisplayContainerProps {
  cachedChart: CachedChart;
  personToShow: PersonToShow | null;
  chartPerson?: Person | null;
  birthDataToShow: BirthData | null;
  chartSubjectAvatar: string;
  activeTab: string;
  isGenerating: boolean;
  onRegenerateChart: () => void;
  onPersonChange: (person: any) => void;
  onAddPersonClick: () => void;
  onClearCache: () => void;
  onShare: () => void;
}

/**
 * Container component for chart display with main chart and sidebar
 */
export default function ChartDisplayContainer({
  cachedChart,
  personToShow,
  chartPerson,
  birthDataToShow,
  chartSubjectAvatar,
  activeTab,
  isGenerating,
  onRegenerateChart,
  onPersonChange,
  onAddPersonClick,
  onClearCache,
  onShare
}: ChartDisplayContainerProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-6">
      {/* Main Chart */}
      <div className="min-w-0 lg:col-span-4">
        <NatalChartDisplay
          svgContent={cachedChart.svg}
          chartName={
            cachedChart.metadata?.name ||
            personToShow?.name ||
            "Natal Chart"
          }
          birthData={
            birthDataToShow ||
            {
              dateOfBirth: "",
              timeOfBirth: "",
              locationOfBirth: "",
              coordinates: { lat: "", lon: "" }
            }
          }
          chartData={cachedChart.metadata?.chartData}
          personName={cachedChart.metadata?.name || personToShow?.name}
          personAvatar={chartSubjectAvatar}
          onShare={onShare}
        />
      </div>

      {/* Sidebar with Actions */}
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
        {/* Quick Actions */}
        <div className="rounded-3xl border border-border-button-default bg-background-primary-default">
          <ChartQuickActions
            chartPerson={chartPerson}
            onRegenerateChart={onRegenerateChart}
            isGenerating={isGenerating}
            onPersonChange={onPersonChange}
            onAddPersonClick={onAddPersonClick}
            chartId={cachedChart?.id}
          />
        </div>

        {/* Birth Data Summary */}
        {birthDataToShow && (
          <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
            <BirthDataSummary
              birthData={birthDataToShow}
              personName={cachedChart?.metadata?.name || personToShow?.name}
              timeZone={cachedChart?.metadata?.timeZone}
              utcOffset={cachedChart?.metadata?.utcOffset}
            />
          </div>
        )}

        {/* Interpretation Sidebar with Draggable Sections - Show when interpretation tab is active */}
        {activeTab === 'interpretation' && cachedChart?.metadata?.chartData && (
          <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
            <InterpretationSidebar 
              className="border-0"
              onSectionClick={(sectionId) => {
                // Scroll to section in main interpretation view
                const element = document.getElementById(`section-${sectionId}`);
                element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </div>
        )}
        
      </div>
    </div>
  );
}