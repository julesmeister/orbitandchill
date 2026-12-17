/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { RiCalendarEventLine } from '@remixicon/react';
import { useChartTab } from '../../store/chartStore';
import ChartPanelLayout from '@/components/charts/ChartPanelLayout';
import NatalChartDisplay from '../charts/NatalChartDisplay';
import InterpretationSidebar from '../charts/InterpretationSidebar';
import {
  formatEventDate,
  generateEventChartName
} from '../../utils/eventUtils';
import {
  createChartShareData,
  generateBirthDataForChart
} from '../../utils/chartGeneration';
import { formatTime12Hour } from '../../utils/timeNavigation';

interface EventChartContainerProps {
  chartData: { svg: string; metadata?: { chartData?: import('../../utils/natalChart').NatalChartData } } | null;
  eventTitle: string;
  eventDate: string;
  selectedTime: string;
  userBirthData: any;
}

export default function EventChartContainer({
  chartData,
  eventTitle,
  eventDate,
  selectedTime,
  userBirthData
}: EventChartContainerProps) {
  const { activeTab } = useChartTab();

  if (!chartData) {
    return (
      <div className="bg-background-primary-default border border-separator-border p-12 rounded-2xl">
        <div className="text-center">
          <p className="text-text-primary">Click a time option above to generate the chart</p>
        </div>
      </div>
    );
  }

  return (
    <ChartPanelLayout sidebar={
      <>
        {/* Event Info */}
        <section className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
          <div className="flex items-center gap-3 border-b border-separator-border bg-background-secondary-default p-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-primary-default">
              <RiCalendarEventLine aria-hidden="true" className="size-5 text-foreground-icon-primary" />
            </div>
            <h4 className="text-headline-medium text-text-primary">Event Details</h4>
          </div>
          <div className="p-4">
            <div className="rounded-xl border border-border-button-default bg-background-primary-default p-3">
              <p className="text-caption-1-medium text-text-secondary">Date and time</p>
              <p className="text-body-medium text-text-primary">{formatEventDate(eventDate)} at {formatTime12Hour(selectedTime)}</p>
            </div>
          </div>
        </section>

        {/* Interpretation Sidebar - Only show when interpretation tab is active */}
        {activeTab === 'interpretation' && (
          <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
            <InterpretationSidebar
              onSectionClick={(sectionId) => {
                const element = document.getElementById(`section-${sectionId}`);
                element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="border-0"
            />
          </div>
        )}
      </>
    }>
      <NatalChartDisplay
        svgContent={chartData.svg}
        chartName={generateEventChartName(eventTitle, eventDate, selectedTime)}
        birthData={generateBirthDataForChart(eventDate, selectedTime, userBirthData)}
        chartData={chartData.metadata?.chartData}
        onShare={() => {
          const shareData = createChartShareData(eventTitle, eventDate);
          navigator.share?.(shareData);
        }}
      />
    </ChartPanelLayout>
  );
}