/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { useState } from "react";


import dynamic from "next/dynamic";
import HoraryTimeForm from "../forms/HoraryTimeForm";
import VoidMoonCountdown from "./VoidMoonCountdown";

const LiveClock = dynamic(() => import("./LiveClock"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center">
      <div className="flex items-center gap-3">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-text-primary animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 bg-text-primary animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 bg-text-primary animate-bounce"></div>
        </div>
        <div className="text-lg text-text-secondary">
          Loading time...
        </div>
      </div>
    </div>
  ),
});

interface HoraryQuestionFormProps {
  question: string;
  setQuestion: (question: string) => void;
  isAnalyzing: boolean;
  onSubmit: () => void;
  voidStatus: {
    isVoid: boolean;
    isLoading: boolean;
    moonSign?: string;
    nextSignChange?: Date;
  };
  locationDisplay: {
    name: string;
    shortName: string;
    source: 'current' | 'birth' | 'fallback';
  };
  onShowLocationToast: () => void;
  useCustomTime: boolean;
  setUseCustomTime: (use: boolean) => void;
  customTimeData: any;
  setCustomTimeData: (data: any) => void;
}

export default function HoraryQuestionForm({
  question,
  setQuestion,
  isAnalyzing,
  onSubmit,
  voidStatus,
  locationDisplay,
  onShowLocationToast,
  useCustomTime,
  setUseCustomTime,
  customTimeData,
  setCustomTimeData
}: HoraryQuestionFormProps) {
  return (
    <div className="bg-background-primary-default p-8">
      {/* Compact Oracle & Time Info */}
      <div className="mb-6 border border-separator-border">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
          {/* Oracle Header & Time Selection */}
          <div className="lg:border-r border-separator-border flex flex-col" style={{ backgroundColor: 'var(--color-brand-lavender)' }}>
            <div className="p-4 flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-text-primary flex items-center justify-center">
                  <span className="text-text-white text-lg">🔮</span>
                </div>
                <div>
                  <h2 className=" text-lg font-bold text-text-primary">Horary Oracle</h2>
                  <p className=" text-xs text-text-secondary">Astrological guidance at inquiry moment</p>
                </div>
              </div>
              
              {/* Information about time & location when custom time is selected */}
              {useCustomTime && (
                <div className="mt-3 p-3 border border-black/30 bg-white/90 rounded-xl">
                  <div className="text-xs text-text-secondary space-y-1.5">
                    <div className="font-bold text-text-primary mb-1">Why Time & Location Matter</div>
                    <p>Horary requires the exact moment and place to calculate planetary positions. The cosmic snapshot at your question's birth reveals the answer.</p>
                    <div className="space-y-0.5 text-text-tertiary">
                      <p>• <strong>Time:</strong> Determines planetary houses and aspects</p>
                      <p>• <strong>Location:</strong> Sets the ascendant and house cusps</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Time Selection - Anchored to bottom */}
            <div className="p-4 border-t border-separator-border">
              <h4 className=" text-xs font-bold text-text-secondary mb-2">Time Selection</h4>

              <div className="grid grid-cols-2 gap-1">
                <Button
                  variant={!useCustomTime ? "primary" : "ghost"}
                  size="small"
                  onClick={() => {
                    setUseCustomTime(false);
                    setCustomTimeData(null);
                  }}
                >
                  🕐 Current
                </Button>

                <Button
                  variant={useCustomTime ? "primary" : "ghost"}
                  size="small"
                  onClick={() => {
                    setUseCustomTime(true);
                  }}
                >
                  ⏰ Custom
                </Button>
              </div>
            </div>
          </div>

          {/* Time Display or Custom Time Form */}
          {!useCustomTime ? (
            <div className="p-4 bg-background-primary-default">
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className=" text-sm font-bold text-text-primary">Chart Cast Time</h3>
                  <div className="flex-1 h-px bg-background-tertiary-default"></div>
                </div>

                <LiveClock />

                <div className="flex items-center justify-between text-xs border-t border-separator-border pt-2">
                  <div className="flex items-center space-x-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${voidStatus.isLoading ? 'bg-gray-400 animate-pulse' : voidStatus.isVoid ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                    <span className=" font-bold text-text-secondary">☽</span>
                    <span className={` font-bold ${voidStatus.isVoid ? 'text-text-primary' : 'text-state-success-text'}`}>
                      {voidStatus.isLoading ? 'Checking' : voidStatus.isVoid ? 'Void' : 'Active'}
                    </span>
                  </div>
                  {voidStatus.moonSign && (
                    <span className="text-text-tertiary capitalize text-xs">
                      {voidStatus.moonSign}
                    </span>
                  )}
                </div>

                <div className="text-xs text-text-tertiary">
                  <div className="flex items-center justify-between">
                    <span className="truncate">Using: <span className="font-medium">{locationDisplay.shortName}</span></span>
                    <div className="flex items-center gap-1 ml-2">
                      <span>
                        {locationDisplay.source === 'current' && '📍'}
                        {locationDisplay.source === 'birth' && '🏠'}
                        {locationDisplay.source === 'fallback' && '🏙️'}
                      </span>
                      <Button
                        variant="ghost"
                        size="small"
                        className="ml-1"
                        onClick={onShowLocationToast}
                        title="Change location"
                      >
                        ⚙️
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Void Moon Countdown */}
                {voidStatus.isVoid && voidStatus.nextSignChange && (
                  <VoidMoonCountdown
                    nextSignChange={voidStatus.nextSignChange}
                    className="text-xs border-t border-separator-border pt-2"
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="p-4" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className=" text-sm font-bold text-text-primary">Custom Chart Time</h3>
                  <div className="flex-1 h-px bg-text-primary"></div>
                </div>
                
                <HoraryTimeForm
                  onSubmit={(data) => {
                    setCustomTimeData(data);
                  }}
                  onCancel={() => {
                    setUseCustomTime(false);
                  }}
                  initialData={customTimeData}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Question Input */}
        <div className="relative">
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your specific question here..."
            className="w-full h-40 px-4 py-3 border border-separator-border bg-background-primary-default focus:outline-none focus:ring-2 focus:ring-border-focus-ring resize-none rounded-xl"
          />
          {question.length > 0 && (
            <div className="absolute bottom-3 right-3 text-xs text-text-tertiary">
              {question.length} characters
            </div>
          )}
        </div>

        <Button
          variant="primary"
          className="w-full"
          onClick={onSubmit}
          disabled={!question.trim() || isAnalyzing || (useCustomTime && !customTimeData)}
        >
          {isAnalyzing ? (
          <div className="flex items-center justify-center">
          <div className="flex items-center space-x-1 mr-3">
          <div className="w-2 h-2 bg-background-primary-default animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 bg-background-primary-default animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 bg-background-primary-default animate-bounce"></div>
          </div>
          Casting Horary Chart...
          </div>
          ) : (
          <div className="flex items-center justify-center">
          <span className="mr-3">✨</span>
          Cast Horary Chart
          </div>
          )}
        </Button>
      </div>
    </div>
  );
}