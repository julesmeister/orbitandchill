/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiCheckLine, RiErrorWarningLine } from "@remixicon/react";
import React, { memo } from 'react';
import { Chip } from '@/components/base/badges/chip';

interface TextStats {
  words: number;
  characters: number;
  readingTime: number;
}

interface Validation {
  isValid: boolean;
  errors: string[];
}

interface EditorStatsProps {
  textStats: TextStats;
  validation: Validation;
  showValidation: boolean;
  minWords: number;
  minCharacters: number;
}

function Requirement({ met, metLabel, pendingLabel }: { met: boolean; metLabel: string; pendingLabel: string }) {
  return (
    <Chip variant="caption" color={met ? 'lime' : 'neutral'} className="gap-1">
      {met && <RiCheckLine aria-hidden className="size-3.5" />}
      {met ? metLabel : pendingLabel}
    </Chip>
  );
}

const EditorStats: React.FC<EditorStatsProps> = ({
  textStats,
  validation,
  showValidation,
  minWords,
  minCharacters
}) => {
  return (
    <div className="border-t border-separator-border bg-background-secondary-default">
      <div className="flex flex-col items-start justify-between gap-3 px-3 py-3 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-2-medium text-text-secondary" aria-live="polite">
          <span>{textStats.words} {textStats.words === 1 ? 'word' : 'words'}</span>
          <span aria-hidden className="text-text-tertiary">•</span>
          <span>{textStats.characters} characters</span>
          <span aria-hidden className="text-text-tertiary">•</span>
          <span>{textStats.readingTime} min read</span>
        </div>

        {showValidation && (
          <div className="flex items-center gap-2">
            <Requirement
              met={textStats.words >= minWords}
              metLabel="Words"
              pendingLabel={`${minWords - textStats.words} more words`}
            />
            <Requirement
              met={textStats.characters >= minCharacters}
              metLabel="Length"
              pendingLabel={`${minCharacters - textStats.characters} more chars`}
            />
          </div>
        )}
      </div>

      {showValidation && !validation.isValid && (
        <div className="flex items-center gap-2 border-t border-separator-border bg-background-primary-default px-3 py-3 sm:px-6">
          <RiErrorWarningLine aria-hidden className="size-4 shrink-0 text-foreground-icon-error" />
          <span className="text-body-2-regular text-text-error-primary">
            {validation.errors.join(' • ')}
          </span>
        </div>
      )}
    </div>
  );
};

export default memo(EditorStats);
