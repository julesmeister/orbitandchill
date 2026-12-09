/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

// Analytics helpers removed - using Google Analytics
// Stub functions for backward compatibility
const getGeneratedPercentage = (analytics: any) => 0;
const getBookmarkPercentage = (analytics: any) => 0;
const getManualPercentage = (analytics: any) => 0;

interface FeatureAdoptionProps {
  analytics: any;
}

export default function FeatureAdoption({ analytics }: FeatureAdoptionProps) {
  return (
    <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl">
      <h3 className=" text-lg font-bold text-text-primary mb-4">Feature Adoption</h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className=" text-sm text-text-primary">Electional Astrology (Auto-generation)</span>
          <div className="flex items-center space-x-2">
            <div className="w-32 bg-background-tertiary-default rounded-full h-2">
              <div 
                className="bg-accent-600 h-2 rounded-full" 
                style={{ 
                  width: `${getGeneratedPercentage(analytics)}%` 
                }}
              ></div>
            </div>
            <span className=" text-xs text-text-tertiary w-12">
              {getGeneratedPercentage(analytics)}%
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className=" text-sm text-text-primary">Manual Event Creation</span>
          <div className="flex items-center space-x-2">
            <div className="w-32 bg-background-tertiary-default rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ 
                  width: `${getManualPercentage(analytics)}%` 
                }}
              ></div>
            </div>
            <span className=" text-xs text-text-tertiary w-12">
              {getManualPercentage(analytics)}%
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className=" text-sm text-text-primary">Event Bookmarking</span>
          <div className="flex items-center space-x-2">
            <div className="w-32 bg-background-tertiary-default rounded-full h-2">
              <div 
                className="bg-purple-600 h-2 rounded-full" 
                style={{ 
                  width: `${getBookmarkPercentage(analytics)}%` 
                }}
              ></div>
            </div>
            <span className=" text-xs text-text-tertiary w-12">
              {getBookmarkPercentage(analytics)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}