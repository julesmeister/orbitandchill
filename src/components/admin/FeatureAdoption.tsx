/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { Meter } from '@/components/base/meter/meter';
import { AdminPanel } from './overview/AdminPanel';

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
    <AdminPanel title="Feature Adoption">
      <div className="flex flex-col gap-5">
        <Meter label="Electional Astrology (Auto-generation)" value={getGeneratedPercentage(analytics)} tone="accent" />
        <Meter label="Manual Event Creation" value={getManualPercentage(analytics)} tone="success" />
        <Meter label="Event Bookmarking" value={getBookmarkPercentage(analytics)} tone="warning" />
      </div>
    </AdminPanel>
  );
}
