/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

// Analytics helpers removed - using Google Analytics
// Stub functions for backward compatibility
const getGeneratedPercentage = (analytics: any) => 0;
const getBeneficPercentage = (analytics: any) => 0;
const getBookmarkPercentage = (analytics: any) => 0;

interface UsageInsightsProps {
  analytics: any;
}

export default function UsageInsights({ analytics }: UsageInsightsProps) {
  return (
    <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl">
      <h3 className=" text-lg font-bold text-text-primary mb-6">Usage Insights</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6 border border-separator-border rounded-2xl">
          <div className="text-3xl font-bold text-text-primary mb-2">
            {getGeneratedPercentage(analytics)}%
          </div>
          <div className=" text-sm text-text-tertiary">Generated Events</div>
          <div className=" text-xs text-text-tertiary mt-1">
            Users prefer auto-generated optimal timing
          </div>
        </div>
        
        <div className="text-center p-6 border border-separator-border rounded-2xl">
          <div className="text-3xl font-bold text-text-primary mb-2">
            {getBeneficPercentage(analytics)}%
          </div>
          <div className=" text-sm text-text-tertiary">Benefic Events</div>
          <div className=" text-xs text-text-tertiary mt-1">
            Users focus on positive timing
          </div>
        </div>
        
        <div className="text-center p-6 border border-separator-border rounded-2xl">
          <div className="text-3xl font-bold text-text-primary mb-2">
            {getBookmarkPercentage(analytics)}%
          </div>
          <div className=" text-sm text-text-tertiary">Bookmark Rate</div>
          <div className=" text-xs text-text-tertiary mt-1">
            Events saved for later reference
          </div>
        </div>
      </div>
    </div>
  );
}