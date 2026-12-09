/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShare, faDownload, faClock, faQuestion } from "@fortawesome/free-solid-svg-icons";
import { HoraryQuestion } from "../../store/horaryStore";
import { useUserStore } from "../../store/userStore";
import { useSharedLocation } from "../../hooks/useSharedLocation";
import { convertToNatalFormat } from "../../utils/horaryCalculations";
import { NatalChartData } from "../../utils/natalChart";
import InteractiveHoraryChart from "./InteractiveHoraryChart";

interface HoraryChartDisplayProps {
  svgContent: string;
  question: HoraryQuestion;
  onShare?: () => void;
  onRealChartDataReady?: (realChartData: NatalChartData) => void;
}

export default function HoraryChartDisplay({
  svgContent,
  question,
  onShare,
  onRealChartDataReady,
}: HoraryChartDisplayProps) {
  const [showFullQuestion, setShowFullQuestion] = useState(false);
  const { user } = useUserStore();
  const { locationDisplay } = useSharedLocation();
  
  // Debug: Log question structure
  // console.log('HoraryChartDisplay question:', {
  //   id: question.id,
  //   hasChartData: !!question.chartData,
  //   chartDataKeys: question.chartData ? Object.keys(question.chartData) : 'none',
  //   chartDataStructure: question.chartData,
  //   metadataKeys: question.chartData?.metadata ? Object.keys(question.chartData.metadata) : 'none'
  // });

  // Convert to Date object if it's a string (from persistence)
  const questionDate = (() => {
    if (question.date instanceof Date) {
      return question.date;
    }
    
    // Handle string dates carefully
    const dateValue = new Date(question.date);
    
    // Check if the date is valid
    if (isNaN(dateValue.getTime())) {
      console.warn('Invalid date in question:', question.date, 'Using current time instead');
      return new Date();
    }
    
    // Check if the date is suspiciously old (like 1970)
    if (dateValue.getFullYear() < 1990) {
      console.warn('Suspiciously old date in question:', dateValue, 'Using current time instead');
      return new Date();
    }
    
    return dateValue;
  })();

  // Generate real chart data and pass it to parent component
  useEffect(() => {
    const generateRealChartData = async () => {
      if (!onRealChartDataReady) return;

      try {
        // Extract location with same priority logic as InteractiveHoraryChart
        let coordinates: { lat: number; lng: number } | undefined;

        if (question?.customLocation) {
          // Priority 1: Use custom location from question
          coordinates = {
            lat: parseFloat(question.customLocation.coordinates.lat),
            lng: parseFloat(question.customLocation.coordinates.lon)
          };
        } else if (user?.birthData?.coordinates) {
          // Priority 2: Use user's birth data coordinates
          coordinates = {
            lat: parseFloat(user.birthData.coordinates.lat),
            lng: parseFloat(user.birthData.coordinates.lon)
          };
        }
        // Priority 3: convertToNatalFormat will fallback to London if no coordinates

        const realChartData = await convertToNatalFormat(questionDate, coordinates);
        onRealChartDataReady(realChartData);
      } catch (error) {
        console.error('Error generating real chart data:', error);
      }
    };

    generateRealChartData();
  }, [question?.id, question?.customLocation, user?.birthData?.coordinates, questionDate.getTime()]); // Use stable dependencies

  const handleDownload = () => {
    const blob = new Blob([svgContent], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `horary-chart-${questionDate.toISOString().split('T')[0]}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header Section with Question and Answer */}
      <div className="border-t border-separator-border bg-background-primary-default p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-text-primary flex items-center justify-center">
                <span className="text-text-white text-2xl">🔮</span>
              </div>
              <div>
                <h2 className=" text-3xl font-bold text-text-primary mb-2">Horary Oracle</h2>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-text-secondary">
                    <span className="text-text-primary">⏰</span>
                    <span>
                      Cast on {questionDate.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })} at {questionDate.toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-text-secondary">
                    <span className="text-text-primary">📍</span>
                    <span>
                      {question?.location || 
                       question?.customLocation?.name || 
                       user?.birthData?.locationOfBirth ||
                       (locationDisplay?.name ? `${locationDisplay.name} (current)` : null) ||
                       'Location not recorded'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              className="px-6 py-3 bg-background-primary-default border border-separator-border text-text-primary hover:bg-accent-600 hover:text-text-white transition-all duration-300 font-medium rounded-xl"
              title="Download Chart"
            >
              <span className="mr-2">💾</span>
              Download
            </button>
            {onShare && (
              <button
                onClick={onShare}
                className="px-6 py-3 bg-background-primary-default border border-separator-border text-text-primary hover:bg-accent-600 hover:text-text-white transition-all duration-300 font-medium rounded-xl"
                title="Share Chart"
              >
                <span className="mr-2">📤</span>
                Share
              </button>
            )}
          </div>
        </div>

        {/* Question Display */}
        <div className="border border-separator-border bg-background-secondary-default p-6 mb-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-text-primary flex items-center justify-center">
              <span className="text-text-white text-sm font-bold">Q</span>
            </div>
            <h3 className=" font-bold text-text-primary">Your Question</h3>
          </div>
          <p className={`text-text-primary text-lg leading-relaxed ${!showFullQuestion && question.question.length > 150 ? 'line-clamp-3' : ''}`}>
            "{question.question}"
          </p>
          {question.question.length > 150 && (
            <button
              onClick={() => setShowFullQuestion(!showFullQuestion)}
              className="text-text-primary text-sm mt-3 hover:bg-accent-600 hover:text-text-white px-3 py-1 border border-separator-border transition-all duration-300 font-medium rounded-xl"
            >
              {showFullQuestion ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>

        {/* Answer & Timing Cards */}
        {question.answer && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Answer Card */}
            <div className={`border border-separator-border p-6 ${
              question.answer === 'Yes' 
                ? 'bg-[var(--color-brand-green)]' 
                : question.answer === 'No' 
                ? 'bg-background-tertiary-error' 
                : 'bg-[var(--color-brand-yellow)]'
            }`}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
                  <span className="text-text-white text-sm font-bold">A</span>
                </div>
                <h4 className=" font-bold text-text-primary">Oracle's Answer</h4>
              </div>
              <div className="text-4xl font-bold mb-3 text-text-primary">
                {question.answer}
              </div>
              <p className="text-sm text-text-primary">
                {question.answer === 'Yes' 
                  ? 'The stars favor your inquiry' 
                  : question.answer === 'No' 
                  ? 'The celestial counsel advises against' 
                  : 'The outcome remains in the balance'
                }
              </p>
            </div>

            {/* Timing Card */}
            {question.timing && (
              <div className="border border-separator-border bg-accent-50 p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
                    <span className="text-text-white text-sm">⏰</span>
                  </div>
                  <h4 className=" font-bold text-text-primary">Cosmic Timing</h4>
                </div>
                <div className="text-xl font-bold text-text-primary mb-3">
                  {question.timing}
                </div>
                <p className="text-sm text-text-primary">
                  When the celestial forces align
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chart Display */}
      <div className="border-t border-separator-border bg-background-primary-default p-6">
        <div className="w-full flex justify-center">
          <InteractiveHoraryChart
            svgContent={svgContent}
            chartData={question.chartData?.metadata?.chartData}
            question={question}
            className="w-full h-full"
          />
        </div>
      </div>

    </div>
  );
}