/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { Slider } from '@/components/base/slider/slider';

interface TemperatureControlProps {
  temperature: number;
  onTemperatureChange: (temperature: number) => void;
  label?: string;
  min?: number;
  max?: number;
  step?: number;
}

const formatTemperature = (value: number) => value.toFixed(1);

const TemperatureControl: React.FC<TemperatureControlProps> = ({
  temperature,
  onTemperatureChange,
  label = "Creativity Level",
  min = 0,
  max = 1,
  step = 0.1,
}) => {
  return (
    <div className="flex flex-col gap-1">
      <Slider
        label={`${label}: ${temperature}`}
        thumbLabel={label}
        minValue={min}
        maxValue={max}
        step={step}
        value={temperature}
        onChange={(value) => onTemperatureChange(Math.round(value * 100) / 100)}
        formatValue={formatTemperature}
      />
      <div className="flex justify-between text-caption-1-medium text-text-secondary">
        <span>Conservative</span>
        <span>Creative</span>
      </div>
    </div>
  );
};

export default TemperatureControl;
