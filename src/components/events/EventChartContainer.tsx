/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { useChartTab } from '../../store/chartStore';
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
    <div className="grid grid-cols-1 lg:grid-cols-6 gap-0 border border-separator-border bg-background-primary-default">
      {/* Main Chart */}
      <div className="lg:col-span-4 border-separator-border lg:border-r">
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
      </div>

      {/* Sidebar */}
      <div className="lg:col-span-2 bg-background-primary-default">
        {/* Event Info */}
        <div className="p-6 border-b border-separator-border">
          <h4 className=" text-lg font-bold text-text-primary mb-3">
            Event Details
          </h4>
          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <svg className="w-4 h-4 mr-2 text-text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
              <span className=" text-text-primary">
                {formatEventDate(eventDate)} at {formatTime12Hour(selectedTime)}
              </span>
            </div>
          </div>
        </div>

        {/* Interpretation Sidebar - Only show when interpretation tab is active */}
        {activeTab === 'interpretation' && (
          <InterpretationSidebar
            onSectionClick={(sectionId) => {
              // Scroll to section or handle section navigation
              const element = document.getElementById(`section-${sectionId}`);
              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="border-t border-separator-border"
          />
        )}
      </div>
    </div>
  );
}