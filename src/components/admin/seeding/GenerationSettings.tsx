/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { RiSettings3Line } from '@remixicon/react';
import { NumberField } from '@/components/base/number-field/number-field';
import { Slider } from '@/components/base/slider/slider';
import { SeedingCard } from './seedingUi';

interface GenerationSettingsProps {
  discussionsToGenerate: number;
  repliesPerDiscussion: { min: number; max: number };
  maxNestingDepth: number;
  contentVariation: number;
  onDiscussionsChange: (value: number) => void;
  onMinRepliesChange: (value: number) => void;
  onMaxRepliesChange: (value: number) => void;
  onMaxNestingChange: (value: number) => void;
  onContentVariationChange: (value: number) => void;
}

const formatPercent = (value: number) => `${value}%`;

const GenerationSettings: React.FC<GenerationSettingsProps> = ({
  discussionsToGenerate,
  repliesPerDiscussion,
  maxNestingDepth,
  contentVariation,
  onDiscussionsChange,
  onMinRepliesChange,
  onMaxRepliesChange,
  onMaxNestingChange,
  onContentVariationChange,
}) => {
  return (
    <SeedingCard
      title="Generation Settings"
      icon={RiSettings3Line}
      className="mb-6"
      bodyClassName="flex flex-col gap-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        <NumberField
          label="Discussions"
          minValue={0}
          value={discussionsToGenerate}
          onChange={onDiscussionsChange}
        />
        <NumberField
          label="Min Replies"
          minValue={0}
          value={repliesPerDiscussion.min}
          onChange={onMinRepliesChange}
        />
        <NumberField
          label="Max Replies"
          minValue={0}
          value={repliesPerDiscussion.max}
          onChange={onMaxRepliesChange}
        />
        <NumberField
          label="Max Nesting"
          minValue={0}
          value={maxNestingDepth}
          onChange={onMaxNestingChange}
        />
      </div>
      <Slider
        label={`Content Variation: ${contentVariation}%`}
        thumbLabel="Content variation"
        minValue={0}
        maxValue={100}
        step={1}
        value={contentVariation}
        onChange={onContentVariationChange}
        formatValue={formatPercent}
      />
    </SeedingCard>
  );
};

export default GenerationSettings;
