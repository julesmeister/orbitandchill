/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from 'react';
import StatusToast from '../reusable/StatusToast';
import LoadingSpinner from '../reusable/LoadingSpinner';
import PremiumStatsCards from './premium/PremiumStatsCards';
import PremiumFilters from './premium/PremiumFilters';
import PremiumFeatureCard from './premium/PremiumFeatureCard';
import { usePremiumFilters } from '@/hooks/usePremiumFilters';
import { usePremiumAdmin } from '@/hooks/usePremiumAdmin';
import { PremiumTabProps } from '@/types/premium';

export default function PremiumTab({ isLoading = false }: PremiumTabProps) {
  // StatusToast state
  const [toast, setToast] = useState({
    isVisible: false,
    title: '',
    message: '',
    status: 'info' as 'loading' | 'success' | 'error' | 'info'
  });

  const showToast = (title: string, message: string, status: 'loading' | 'success' | 'error' | 'info') => {
    setToast({ isVisible: true, title, message, status });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Use premium admin hook
  const {
    features,
    hasChanges,
    isLoading: adminIsLoading,
    saveChanges,
    handleFeatureToggle,
    handleToggleAll,
    resetToDefaults
  } = usePremiumAdmin(showToast);

  // Use filter hook
  const {
    filterCategory,
    setFilterCategory,
    filterStatus,
    setFilterStatus,
    activeSection,
    setActiveSection,
    categoryOptions,
    statusOptions,
    sectionTabs,
    filteredFeatures,
  } = usePremiumFilters(features);

  if (isLoading || adminIsLoading) {
    return (
      <LoadingSpinner
        variant="dots"
        size="lg"
        title="Loading Premium Features"
        subtitle="Preparing premium feature management interface..."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className=" text-3xl font-bold text-text-primary mb-2">
            Premium Features
          </h1>
          <p className=" text-text-secondary">
            Control which features are available to free vs premium users
          </p>
        </div>
        
        {hasChanges && (
          <div className="flex items-center gap-3">
            <button
              onClick={resetToDefaults}
              className="px-4 py-2 text-sm bg-background-primary-default text-text-primary font-semibold border-2 border-separator-border transition-all duration-300 hover:bg-background-secondary-hover"
            >
              Reset to Defaults
            </button>
            <button
              onClick={saveChanges}
              className="px-6 py-2 text-sm bg-accent-600 text-text-white font-semibold border-2 border-separator-border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/25"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <PremiumStatsCards features={features} />

      {/* Filters */}
      <PremiumFilters
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        categoryOptions={categoryOptions}
        statusOptions={statusOptions}
        sectionTabs={sectionTabs}
        onToggleAll={handleToggleAll}
      />

      {/* Features List */}
      <div className="bg-background-primary-default border border-separator-border">
        <div className="p-6 border-b border-separator-border">
          <h3 className=" text-lg font-bold text-text-primary">
            Features ({filteredFeatures.length})
          </h3>
          <p className=" text-sm text-text-secondary">
            Manage which features are available to different user tiers
          </p>
        </div>
        
        <div className="divide-y divide-separator-border">
          {filteredFeatures.map((feature) => (
            <PremiumFeatureCard
              key={feature.id}
              feature={feature}
              onToggle={handleFeatureToggle}
            />
          ))}
        </div>
        
        {filteredFeatures.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-black flex items-center justify-center mx-auto mb-4">
              <span className="text-text-white text-2xl">🔍</span>
            </div>
            <h3 className=" text-lg font-bold text-text-primary mb-2">
              No features found
            </h3>
            <p className=" text-text-secondary">
              Try adjusting your filter criteria
            </p>
          </div>
        )}
      </div>

      {/* StatusToast */}
      <StatusToast
        title={toast.title}
        message={toast.message}
        status={toast.status}
        isVisible={toast.isVisible}
        onHide={hideToast}
        duration={toast.status === 'loading' ? 0 : 5000}
      />
    </div>
  );
}