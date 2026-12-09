/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import * as React from 'react';
import { AstrologicalEvent } from '../../utils/astrologicalEventDetection';
import { 
  getEventInterpretation, 
  hasEventInterpretation,
  EventInterpretation,
  EventActionableAdvice 
} from '../../utils/astrological/eventInterpretations';
import { EVENT_TYPE_COLORS } from '../../utils/astrological/eventData';

interface EventModalProps {
  event: AstrologicalEvent;
  isOpen: boolean;
  onClose: () => void;
}

export default function EventModal({ event, isOpen, onClose }: EventModalProps) {
  // Close modal on Escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Get interpretation for this event
  const interpretation = getEventInterpretation(event.type, event.name, event.description);

  // Close modal when clicking outside
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const formatDuration = (duration?: AstrologicalEvent['duration']) => {
    if (!duration) return '';
    
    const parts = [];
    if (duration.years) parts.push(`${duration.years} year${duration.years > 1 ? 's' : ''}`);
    if (duration.months) parts.push(`${duration.months} month${duration.months > 1 ? 's' : ''}`);
    if (duration.weeks) parts.push(`${duration.weeks} week${duration.weeks > 1 ? 's' : ''}`);
    if (duration.days) parts.push(`${duration.days} day${duration.days > 1 ? 's' : ''}`);
    if (duration.hours) parts.push(`${duration.hours} hour${duration.hours > 1 ? 's' : ''}`);
    
    return parts.join(', ');
  };

  return (
    <div 
      className="fixed inset-0 bg-transparent flex items-center justify-center z-50 p-4"
      onClick={handleOverlayClick}
    >
      <div className="bg-background-primary-default border border-separator-border max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div 
          className="p-6 border-b-2 border-separator-border"
          style={{ backgroundColor: EVENT_TYPE_COLORS[event.type] }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-4xl mr-4">{event.emoji}</span>
              <div>
                <h2 className=" text-2xl font-bold text-text-white">
                  {event.name}
                </h2>
                <p className=" text-white/90 text-lg">
                  {event.description}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-text-white hover:text-gray-200 text-3xl font-bold"
              aria-label="Close modal"
            >
              ×
            </button>
          </div>
        </div>

        {/* Basic Event Info */}
        <div className="p-6 border-b border-separator-border">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-bold">Date:</span>
              <div>{event.date.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</div>
            </div>
            <div>
              <span className="font-bold">Rarity:</span>
              <div className="capitalize">{event.rarity}</div>
            </div>
            {event.duration && (
              <div>
                <span className="font-bold">Duration:</span>
                <div>{formatDuration(event.duration)}</div>
              </div>
            )}
            {event.endDate && (
              <div>
                <span className="font-bold">Until:</span>
                <div>{event.endDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</div>
              </div>
            )}
          </div>
          
          <div className="mt-4">
            <span className="font-bold">Impact:</span>
            <p className="text-text-secondary mt-1">{event.impact}</p>
          </div>
        </div>

        {/* Detailed Interpretation */}
        {interpretation ? (
          <div className="p-6 space-y-6">
            {/* Title and Subtitle */}
            <div className="text-center">
              <h3 className=" text-3xl font-bold text-text-primary mb-2">
                {interpretation.title}
              </h3>
              <p className=" text-xl text-text-secondary">
                {interpretation.subtitle}
              </p>
            </div>

            {/* Main Description */}
            <div className="bg-background-secondary-default border border-separator-border p-6 rounded-2xl">
              <p className=" text-lg leading-relaxed text-text-primary">
                {interpretation.description}
              </p>
            </div>

            {/* Advice Sections */}
            <div className="space-y-6">
              {/* Overview & Energy */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-accent-50 border border-accent-200 p-4 rounded-2xl">
                  <h4 className=" font-bold text-lg mb-2">Overview</h4>
                  <p className="text-sm text-text-secondary">{interpretation.advice.overview}</p>
                </div>
                <div className="bg-[var(--color-brand-lavender)] border border-border-button-default p-4 rounded-2xl">
                  <h4 className=" font-bold text-lg mb-2">Energy</h4>
                  <p className="text-sm text-text-secondary">{interpretation.advice.energy}</p>
                </div>
              </div>

              {/* Timing */}
              <div className="bg-[var(--color-brand-yellow)] border border-border-button-default p-4 rounded-2xl">
                <h4 className=" font-bold text-lg mb-2">Timing</h4>
                <p className="text-sm text-text-secondary">{interpretation.advice.timing}</p>
              </div>

              {/* Dos and Don'ts */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[var(--color-brand-green)] border border-border-button-default p-4 rounded-2xl">
                  <h4 className=" font-bold text-lg mb-3 text-state-success-text">
                    ✅ What To Do
                  </h4>
                  <ul className="space-y-2">
                    {interpretation.advice.dos.map((item, index) => (
                      <li key={index} className="text-sm text-text-secondary flex items-start">
                        <span className="text-state-success-text mr-2">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-background-tertiary-error border border-border-error-default p-4 rounded-2xl">
                  <h4 className=" font-bold text-lg mb-3 text-text-error-primary">
                    ❌ What To Avoid
                  </h4>
                  <ul className="space-y-2">
                    {interpretation.advice.donts.map((item, index) => (
                      <li key={index} className="text-sm text-text-secondary flex items-start">
                        <span className="text-text-error-primary mr-2">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Opportunities and Warnings */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-teal-50 border border-teal-200 p-4 rounded-2xl">
                  <h4 className=" font-bold text-lg mb-3 text-teal-800">
                    🌟 Opportunities
                  </h4>
                  <ul className="space-y-2">
                    {interpretation.advice.opportunities.map((item, index) => (
                      <li key={index} className="text-sm text-text-secondary flex items-start">
                        <span className="text-teal-600 mr-2">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-[var(--color-brand-yellow)] border border-border-button-default p-4 rounded-2xl">
                  <h4 className=" font-bold text-lg mb-3 text-text-primary">
                    ⚠️ Warnings
                  </h4>
                  <ul className="space-y-2">
                    {interpretation.advice.warnings.map((item, index) => (
                      <li key={index} className="text-sm text-text-secondary flex items-start">
                        <span className="text-text-primary mr-2">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Rituals and Affirmations */}
              {(interpretation.advice.rituals || interpretation.advice.affirmations) && (
                <div className="grid md:grid-cols-2 gap-6">
                  {interpretation.advice.rituals && (
                    <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-2xl">
                      <h4 className=" font-bold text-lg mb-3 text-indigo-800">
                        🕯️ Rituals & Practices
                      </h4>
                      <ul className="space-y-2">
                        {interpretation.advice.rituals.map((item, index) => (
                          <li key={index} className="text-sm text-text-secondary flex items-start">
                            <span className="text-indigo-600 mr-2">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {interpretation.advice.affirmations && (
                    <div className="bg-pink-50 border border-pink-200 p-4 rounded-2xl">
                      <h4 className=" font-bold text-lg mb-3 text-pink-800">
                        💭 Affirmations
                      </h4>
                      <ul className="space-y-2">
                        {interpretation.advice.affirmations.map((item, index) => (
                          <li key={index} className="text-sm text-text-secondary flex items-start">
                            <span className="text-pink-600 mr-2">•</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center">
            <div className="bg-background-secondary-default border border-separator-border p-8 rounded-2xl">
              <h3 className=" text-xl font-bold mb-2">
                General Guidance
              </h3>
              <p className="text-text-secondary mb-4">
                While we don't have specific interpretations for this event yet, here's what we know:
              </p>
              <div className="text-left max-w-2xl mx-auto">
                <p className="mb-4"><strong>Impact:</strong> {event.impact}</p>
                <p className="text-sm text-text-secondary">
                  This {event.rarity} astrological event offers an opportunity to attune to cosmic rhythms 
                  and work with the natural flow of planetary energies. Pay attention to themes related to 
                  this event and how they manifest in your life during this period.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-6 border-t border-separator-border bg-background-secondary-default">
          <div className="flex justify-between items-center">
            <p className="text-sm text-text-secondary">
              Use this guidance mindfully and trust your own intuition
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-accent-600 text-text-white font-bold hover:bg-accent-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}