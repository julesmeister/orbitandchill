/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import type { Key } from 'react-aria-components';
import { MOOD_OPTIONS } from '@/hooks/useAIConfiguration';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';

interface MoodSelectorProps {
  discussionIndex: number;
  selectedMood?: string;
  onMoodSelect: (discussionIndex: number, mood: string) => void;
}

const DEFAULT_MOOD = 'supportive';

const MoodSelector: React.FC<MoodSelectorProps> = ({
  discussionIndex,
  selectedMood,
  onMoodSelect,
}) => {
  const handleSelectionChange = (keys: Set<Key>) => {
    const [key] = keys;
    if (key !== undefined) onMoodSelect(discussionIndex, String(key));
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-caption-1-semibold text-text-secondary">Reply Mood</span>
      <SegmentedControl
        aria-label="Reply mood"
        selectedKeys={[selectedMood || DEFAULT_MOOD]}
        onSelectionChange={handleSelectionChange}
        className="flex-wrap"
      >
        {MOOD_OPTIONS.map((mood) => (
          <SegmentedControlItem key={mood.name} id={mood.name} aria-label={`${mood.name}: ${mood.description}`}>
            <span aria-hidden className="me-1">{mood.emoji}</span>
            <span className="capitalize">{mood.name}</span>
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
};

export default React.memo(MoodSelector);
