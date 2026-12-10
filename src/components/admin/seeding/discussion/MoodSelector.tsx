/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import React from 'react';
import { MOOD_OPTIONS } from '@/hooks/useAIConfiguration';

interface MoodSelectorProps {
  discussionIndex: number;
  selectedMood?: string;
  onMoodSelect: (discussionIndex: number, mood: string) => void;
}

const MoodSelector: React.FC<MoodSelectorProps> = ({
  discussionIndex,
  selectedMood,
  onMoodSelect,
}) => {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-text-secondary font-semibold mr-2">Reply Mood:</span>
      <div className="flex gap-1">
        {MOOD_OPTIONS.map((mood) => (
          <Button
            variant={selectedMood === mood.name || (!selectedMood && mood.name === 'supportive') ? "primary" : "secondary"}
            size="small"
            key={mood.name}
            onClick={() => onMoodSelect(discussionIndex, mood.name)}
            title={mood.description}
          >
            <span className="text-base">{mood.emoji}</span>
            <span className="font-medium capitalize">{mood.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default MoodSelector;