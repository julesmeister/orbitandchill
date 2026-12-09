/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faInfoCircle } from '@fortawesome/free-solid-svg-icons';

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

const EditorStats: React.FC<EditorStatsProps> = ({
  textStats,
  validation,
  showValidation,
  minWords,
  minCharacters
}) => {
  return (
    <div className="border-t border-separator-border bg-background-secondary-default">
      {/* Main Stats Bar */}
      <div className="px-3 sm:px-6 py-3 sm:py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          {/* Left: Writing Statistics */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-text-primary"></div>
              <span className="text-sm font-medium text-text-primary">
                {textStats.words} {textStats.words === 1 ? 'word' : 'words'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-text-primary"></div>
              <span className="text-sm font-medium text-text-primary">
                {textStats.characters} characters
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-text-primary"></div>
              <span className="text-sm font-medium text-text-primary">
                {textStats.readingTime} min read
              </span>
            </div>
          </div>

          {/* Right: Validation Status */}
          {showValidation && (
            <div className="flex items-center gap-3">
              {/* Word Count Indicator */}
              <div className={`flex items-center gap-2 px-3 py-2 border border-separator-border transition-all duration-200 ${
                textStats.words >= minWords 
                  ? 'bg-text-primary text-text-white' 
                  : 'bg-background-primary-default text-text-primary'
              }`}>
                <div className={`w-2 h-2 transition-all duration-200 ${
                  textStats.words >= minWords 
                    ? 'bg-background-primary-default' 
                    : 'bg-text-primary'
                }`}></div>
                <span className="text-xs font-medium">
                  {textStats.words >= minWords ? 'Words ✓' : `${minWords - textStats.words} more words`}
                </span>
              </div>
              
              {/* Character Count Indicator */}
              <div className={`flex items-center gap-2 px-3 py-2 border border-separator-border transition-all duration-200 ${
                textStats.characters >= minCharacters 
                  ? 'bg-text-primary text-text-white' 
                  : 'bg-background-primary-default text-text-primary'
              }`}>
                <div className={`w-2 h-2 transition-all duration-200 ${
                  textStats.characters >= minCharacters 
                    ? 'bg-background-primary-default' 
                    : 'bg-text-primary'
                }`}></div>
                <span className="text-xs font-medium">
                  {textStats.characters >= minCharacters ? 'Length ✓' : `${minCharacters - textStats.characters} more chars`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Validation Messages */}
      {showValidation && !validation.isValid && (
        <div className="border-t border-separator-border bg-background-primary-default px-3 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 bg-text-primary flex items-center justify-center flex-shrink-0">
              <FontAwesomeIcon icon={faInfoCircle} className="w-3 h-3 text-text-white" />
            </div>
            <span className="text-sm text-text-primary">
              {validation.errors.join(' • ')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorStats;