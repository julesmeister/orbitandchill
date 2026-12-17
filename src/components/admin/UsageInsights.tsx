/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { AdminPanel } from './overview/AdminPanel';

// Analytics helpers removed - using Google Analytics
// Stub functions for backward compatibility
const getGeneratedPercentage = (analytics: any) => 0;
const getBeneficPercentage = (analytics: any) => 0;
const getBookmarkPercentage = (analytics: any) => 0;

interface UsageInsightsProps {
  analytics: any;
}

const INSIGHTS = [
  { label: 'Generated Events', hint: 'Users prefer auto-generated optimal timing', getValue: getGeneratedPercentage },
  { label: 'Benefic Events', hint: 'Users focus on positive timing', getValue: getBeneficPercentage },
  { label: 'Bookmark Rate', hint: 'Events saved for later reference', getValue: getBookmarkPercentage },
] as const;

export default function UsageInsights({ analytics }: UsageInsightsProps) {
  return (
    <AdminPanel title="Usage Insights">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {INSIGHTS.map((insight) => (
          <div key={insight.label} className="flex flex-col items-center gap-1 rounded-2xl bg-background-secondary-default p-5 text-center">
            <span className="text-title-1-medium text-text-primary tabular-nums">{insight.getValue(analytics)}%</span>
            <span className="text-body-medium text-text-secondary">{insight.label}</span>
            <span className="text-caption-1-regular text-text-tertiary">{insight.hint}</span>
          </div>
        ))}
      </div>
    </AdminPanel>
  );
}
