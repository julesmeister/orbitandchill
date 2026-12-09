/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from 'react';
import { EmbeddedChart } from '../../types/threads';
import { createEmbeddedChart, ChartShareData } from '../../utils/chartSharing';
import { useUserStore } from '../../store/userStore';
import { useNatalChart } from '../../hooks/useNatalChart';
import ChartSummaryCard from './ChartSummaryCard';

interface ChartSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChartSelect: (chart: EmbeddedChart) => void;
}

export default function ChartSelectionModal({ isOpen, onClose, onChartSelect }: ChartSelectionModalProps) {
  const [selectedChartType, setSelectedChartType] = useState<'natal' | 'horary' | 'event'>('natal');
  const [isGenerating, setIsGenerating] = useState(false);
  const { user } = useUserStore();
  const { cachedChart, generateChart } = useNatalChart();

  console.log('ChartSelectionModal render - isOpen:', isOpen);

  if (!isOpen) {
    console.log('Modal not open, returning null');
    return null;
  }

  console.log('Modal should be visible now');

  const handleGenerateAndAttach = async (chartType: 'natal' | 'horary' | 'event') => {
    if (!user) return;

    setIsGenerating(true);
    try {
      let shareData: ChartShareData;
      
      switch (chartType) {
        case 'natal':
          if (!user.birthData) {
            alert('Please complete your birth data in your profile to generate a natal chart.');
            return;
          }
          
          // Generate or use cached natal chart
          let natalChart = cachedChart;
          if (!natalChart) {
            natalChart = await generateChart({
              name: user.username || 'User',
              dateOfBirth: user.birthData.dateOfBirth,
              timeOfBirth: user.birthData.timeOfBirth,
              locationOfBirth: user.birthData.locationOfBirth,
              coordinates: user.birthData.coordinates
            });
          }
          
          if (!natalChart) {
            alert('Failed to generate natal chart.');
            return;
          }

          shareData = {
            chartType: 'natal',
            svgContent: natalChart.svg,
            metadata: {
              ...natalChart.metadata,
              birthData: user.birthData
            },
            name: user.username || 'User'
          };
          break;
          
        case 'horary':
          // For now, show message that horary charts need to be created from horary page
          alert('To attach a horary chart, please create one from the Horary page first.');
          return;
          
        case 'event':
          // For now, show message that event charts need to be created from events page  
          alert('To attach an event chart, please create one from the Events page first.');
          return;
          
        default:
          return;
      }

      const embeddedChart = createEmbeddedChart(shareData);
      onChartSelect(embeddedChart);
    } catch (error) {
      console.error('Error generating chart:', error);
      alert('Failed to generate chart. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-text-primary bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-background-primary-default border border-separator-border max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-separator-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className=" text-2xl font-bold text-text-primary">
                Select Chart to Attach
              </h2>
              <p className=" text-text-secondary mt-1">
                Choose which type of chart you'd like to share in your discussion
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-background-secondary-hover border border-separator-border transition-colors rounded-xl"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Chart Type Selection */}
          <div className="mb-6">
            <h3 className=" font-bold text-text-primary mb-4">Chart Type</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { 
                  type: 'natal' as const, 
                  title: 'Natal Chart', 
                  description: 'Your birth chart with planetary positions',
                  available: !!user?.birthData,
                  color: '#6bdbff'
                },
                { 
                  type: 'horary' as const, 
                  title: 'Horary Chart', 
                  description: 'Question-based divination chart',
                  available: false,
                  color: '#f2e356'
                },
                { 
                  type: 'event' as const, 
                  title: 'Event Chart', 
                  description: 'Chart for a specific time and event',
                  available: false,
                  color: '#ff91e9'
                }
              ].map((option) => (
                <button
                  key={option.type}
                  onClick={() => setSelectedChartType(option.type)}
                  disabled={!option.available}
                  className={`p-4 border border-separator-border text-left transition-all duration-300 ${
                    selectedChartType === option.type
                      ? 'bg-text-primary text-text-white'
                      : option.available 
                        ? 'bg-background-primary-default text-text-primary hover:bg-background-secondary-hover'
                        : 'bg-background-secondary-default text-text-tertiary cursor-not-allowed'
                  }`}
                  style={{ backgroundColor: selectedChartType === option.type ? '#000' : option.available ? option.color : '#f3f4f6' }}
                >
                  <h4 className=" font-bold mb-2">{option.title}</h4>
                  <p className="text-sm opacity-80">{option.description}</p>
                  {!option.available && option.type !== 'natal' && (
                    <p className="text-xs mt-2 opacity-60">Coming soon</p>
                  )}
                  {!option.available && option.type === 'natal' && (
                    <p className="text-xs mt-2 opacity-60">Complete birth data required</p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Current Chart Preview */}
          {selectedChartType === 'natal' && cachedChart && user?.birthData && (
            <div className="mb-6">
              <h3 className=" font-bold text-text-primary mb-4">Current Chart</h3>
              <ChartSummaryCard
                chartType="natal"
                metadata={{
                  name: user.username || 'User',
                  chartTitle: `${user.username || 'User'}'s Natal Chart`,
                  birthData: user.birthData,
                  planetSummary: [],
                  houseSummary: [],
                  majorAspects: []
                }}
                isSelected={true}
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-separator-border bg-background-primary-default text-text-primary hover:bg-background-secondary-hover transition-colors font-bold rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={() => handleGenerateAndAttach(selectedChartType)}
              disabled={isGenerating || (selectedChartType === 'natal' && !user?.birthData)}
              className="px-6 py-3 bg-accent-600 text-text-white hover:bg-accent-700 disabled:bg-background-primary-disabled disabled:cursor-not-allowed transition-colors font-bold"
            >
              {isGenerating ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Generating...
                </div>
              ) : (
                'Attach Chart'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}