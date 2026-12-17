/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useUserStore } from '@/store/userStore';
import { Button } from '@/components/base/buttons/button';
import type { Person } from '@/types/people';
import NatalChartDisplay from './NatalChartDisplay';
import ChartPanelLayout from './ChartPanelLayout';
import ChartQuickActions from './ChartQuickActions';
import BirthDataSummary from './BirthDataSummary';
import InterpretationSidebar from './InterpretationSidebar';
import ChartEmptyState from './ChartEmptyState';
import { chartMainView, showChartSidebar } from '@/lib/chart-session/chartView';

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

interface ChartContentRendererProps {
  isLoading: boolean;
  loadingTitle: string;
  loadingDescription: string;
  cachedChart: CachedChart | null;
  personToShow: PersonToShow | null;
  chartPerson?: Person | null;
  birthDataToShow: BirthData | null;
  chartSubjectAvatar: string;
  activeTab: string;
  isGenerating: boolean;
  hasBirthData?: boolean;
  error?: string | null;
  onRetry: () => void;
  onRegenerateChart: () => void;
  onPersonChange: (person: any) => void;
  onAddPersonClick: () => void;
  onClearCache: () => void;
  onShare: () => void;
}

const EMPTY_BIRTH_DATA: BirthData = {
  dateOfBirth: '',
  timeOfBirth: '',
  locationOfBirth: '',
  coordinates: { lat: '', lon: '' },
};

/**
 * Chart page renderer (architecture batch 4).
 * - One persistent layout: the sidebar (people selector + quick actions) stays mounted
 *   in every state, so you can switch or add people while a chart loads or fails.
 * - Only the main panel changes, decided by chartMainView().
 * - Chart ownership is guaranteed upstream by the chart session (useChartPage),
 *   so there is no second "contamination" check here.
 */
export default function ChartContentRenderer({
  isLoading,
  loadingTitle,
  loadingDescription,
  cachedChart,
  personToShow,
  chartPerson,
  birthDataToShow,
  chartSubjectAvatar,
  activeTab,
  isGenerating,
  hasBirthData = false,
  error,
  onRetry,
  onRegenerateChart,
  onPersonChange,
  onAddPersonClick,
  onClearCache,
  onShare
}: ChartContentRendererProps) {
  const { user } = useUserStore();

  const view = chartMainView({
    hasUser: Boolean(user),
    hasChart: Boolean(cachedChart),
    hasError: Boolean(error),
    isLoading,
    isGenerating,
  });

  const loadingState = (
    <ChartEmptyState
      isLoading={true}
      loadingTitle={loadingTitle}
      loadingDescription={loadingDescription}
      isGenerating={isGenerating}
      hasBirthData={hasBirthData}
    />
  );

  if (!showChartSidebar(view)) {
    return loadingState;
  }

  let main;
  if (view === 'chart' && cachedChart) {
    main = (
      <NatalChartDisplay
        key={cachedChart.id || 'chart'}
        svgContent={cachedChart.svg}
        chartName={cachedChart.metadata?.name || personToShow?.name || 'Natal Chart'}
        birthData={birthDataToShow || EMPTY_BIRTH_DATA}
        chartData={cachedChart.metadata?.chartData}
        personName={cachedChart.metadata?.name || personToShow?.name}
        personAvatar={chartSubjectAvatar}
        onShare={onShare}
      />
    );
  } else if (view === 'error') {
    main = (
      <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl border border-border-error-default bg-background-primary-default p-8 text-center">
        <h2 className="text-title-3-semibold text-text-primary">Chart generation failed</h2>
        <p className="text-body-regular text-text-secondary">{error}</p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    );
  } else if (view === 'loading') {
    main = loadingState;
  } else {
    main = <ChartEmptyState hasBirthData={hasBirthData} />;
  }

  return (
    <ChartPanelLayout sidebar={
      <>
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

        {activeTab === 'interpretation' && cachedChart?.metadata?.chartData && (
          <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
            <InterpretationSidebar
              className="border-0"
              onSectionClick={(sectionId) => {
                const element = document.getElementById(`section-${sectionId}`);
                element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </div>
        )}
      </>
    }>
      {main}
    </ChartPanelLayout>
  );
}
