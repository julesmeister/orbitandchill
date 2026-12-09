/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import NatalChartForm from '@/components/forms/NatalChartForm';
import { NatalChartFormData } from '@/hooks/useNatalChartForm';
import ChartPreview from '@/components/charts/ChartPreview';
import { NatalChartSectionConfig } from '@/config/sectionConfigs';
import { User } from '@/types/user';

interface NatalChartSectionProps {
  config: NatalChartSectionConfig;
  user: User | null;
  cachedChart: any;
  shouldShowChart: boolean | null;
  isGenerating: boolean;
  onFormSubmit: (formData: NatalChartFormData) => void;
  onEditData: () => void;
  className?: string;
}

const NatalChartSection: React.FC<NatalChartSectionProps> = ({
  config,
  user,
  cachedChart,
  shouldShowChart,
  isGenerating,
  onFormSubmit,
  onEditData,
  className = ''
}) => {
  const router = useRouter();

  return (
    <section className={`px-[5%] py-20 min-h-screen flex items-center ${className}`} id="natal-chart-section">
      <div className="max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 gap-0 overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-card lg:grid-cols-2">
          {/* Left Side - Form */}
          <div className="p-8 lg:border-e lg:border-separator-border">
            {shouldShowChart && cachedChart && cachedChart.svg && cachedChart.metadata?.birthData ? (
              <div className="space-y-6">
                <ChartPreview
                  svgContent={cachedChart.svg}
                  userName={user?.username || 'Your'}
                  birthData={cachedChart.metadata.birthData}
                />

                {/* Action Buttons - Synapsas Style */}
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push('/chart')}
                    className="h-11 flex-1 rounded-xl bg-accent-600 px-4 text-body-semibold text-text-white transition-colors hover:bg-accent-700"
                  >
                    {config.actionButtons.viewChart}
                  </button>
                  <button
                    onClick={onEditData}
                    className="h-11 flex-1 rounded-xl border border-border-button-default bg-background-primary-default px-4 text-body-semibold text-text-primary transition-colors hover:bg-background-secondary-hover"
                  >
                    {config.actionButtons.editData}
                  </button>
                </div>

                {/* Quick Stats */}
                <div className="rounded-2xl border border-border-button-default p-6" style={{ backgroundColor: config.quickInsights.backgroundColor }}>
                  <h4 className="text-body-semibold text-text-primary mb-4">{config.quickInsights.title}</h4>
                  <div className="text-body-regular text-text-primary space-y-2">
                    {config.quickInsights.items.map((item, index) => (
                      <p key={index}>{item}</p>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <NatalChartForm
                onSubmit={onFormSubmit}
                submitText={
                  isGenerating
                    ? "Generating Chart..."
                    : cachedChart
                      ? "View Your Chart"
                      : "Generate Chart"
                }
                showSubmitButton={true}
              />
            )}
          </div>

          {/* Right Side - Natal Chart Information */}
          <div className="flex flex-col justify-center bg-background-secondary-default p-8">
            <div className="text-left mb-8">
              <h2 className="text-display-4-semibold text-text-primary mb-4">
                {config.title}
              </h2>
              <p className="text-body-regular text-text-secondary mb-4">
                {config.description}
              </p>
            </div>

            <div className="space-y-6">
              {config.features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background-primary-default shadow-xs">
                    <span className="text-2xl">{feature.icon}</span>
                  </div>
                  <div>
                    <h3 className="text-body-semibold text-text-primary mb-2">{feature.title}</h3>
                    <p className="text-body-2-regular text-text-secondary mb-2">
                      {feature.description}
                    </p>
                    <p className="text-caption-1-regular text-text-tertiary">
                      {feature.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NatalChartSection;