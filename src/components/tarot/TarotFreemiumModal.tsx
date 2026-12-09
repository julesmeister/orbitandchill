/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import Link from 'next/link';

interface TarotFreemiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  interpretationsToday: number;
  remainingPlays: number;
  onUpgrade?: () => void;
}

export default function TarotFreemiumModal({
  isOpen,
  onClose,
  interpretationsToday,
  remainingPlays,
  onUpgrade
}: TarotFreemiumModalProps) {
  if (!isOpen) return null;

  const resetTime = new Date();
  resetTime.setDate(resetTime.getDate() + 1);
  resetTime.setHours(0, 0, 0, 0);
  
  const formatResetTime = () => {
    const now = new Date();
    const hoursUntilReset = Math.ceil((resetTime.getTime() - now.getTime()) / (1000 * 60 * 60));
    return `${hoursUntilReset} hour${hoursUntilReset !== 1 ? 's' : ''}`;
  };

  return (
    <div className="fixed inset-0 bg-text-primary/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background-primary-default border border-separator-border p-8 max-w-md w-full rounded-2xl">
        <div className="text-center">
          {remainingPlays > 0 ? (
            <>
              {/* Still has plays left */}
              <div className="text-6xl mb-4">🔮</div>
              <h2 className="text-2xl font-bold mb-4 text-text-primary">
                Welcome to Tarot Learning!
              </h2>
              <div className="bg-accent-50 border border-accent-200 p-4 mb-6 rounded-2xl">
                <p className="text-accent-800 font-inter">
                  <strong>Free Daily Limit:</strong> You can play <strong>{remainingPlays}</strong> more interpretation{remainingPlays !== 1 ? 's' : ''} today!
                </p>
              </div>
              <p className="text-text-secondary mb-6 font-inter">
                Practice interpreting tarot cards with AI-powered scenarios. Free users get 1 interpretation per day.
              </p>
            </>
          ) : (
            <>
              {/* Used up daily limit */}
              <div className="text-6xl mb-4">⏰</div>
              <h2 className="text-2xl font-bold mb-4 text-text-primary">
                Daily Limit Reached
              </h2>
              <div className="bg-[var(--color-brand-yellow)] border border-border-button-default p-4 mb-6 rounded-2xl">
                <p className="text-text-primary font-inter">
                  You've used your <strong>1 free interpretation</strong> for today.
                </p>
                <p className="text-text-primary text-sm mt-2">
                  Reset in approximately {formatResetTime()}
                </p>
              </div>
              <p className="text-text-secondary mb-6 font-inter">
                Come back tomorrow for another free interpretation, or upgrade to premium for unlimited access!
              </p>
            </>
          )}

          {/* Premium Benefits */}
          <div className="border-t border-separator-border pt-6 mb-6">
            <h3 className="font-bold mb-3 text-text-primary">Premium Benefits</h3>
            <ul className="text-left space-y-2 text-sm text-text-secondary font-inter">
              <li className="flex items-center gap-2">
                <span className="text-state-success-text">✓</span>
                Unlimited daily interpretations
              </li>
              <li className="flex items-center gap-2">
                <span className="text-state-success-text">✓</span>
                Access to full leaderboard rankings
              </li>
              <li className="flex items-center gap-2">
                <span className="text-state-success-text">✓</span>
                Advanced card mastery tracking
              </li>
              <li className="flex items-center gap-2">
                <span className="text-state-success-text">✓</span>
                Future: 3-card & Celtic Cross spreads
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {remainingPlays > 0 ? (
              <>
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-3 bg-accent-600 text-text-white font-semibold hover:bg-accent-700 transition-colors"
                >
                  Start Playing
                </button>
                <button
                  onClick={() => {
                    onUpgrade?.();
                    onClose();
                  }}
                  className="flex-1 px-4 py-3 bg-background-primary-default text-text-primary border border-separator-border font-semibold hover:bg-accent-600 hover:text-text-white transition-colors rounded-xl"
                >
                  Upgrade
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-3 bg-background-primary-default text-text-primary border border-separator-border font-semibold hover:bg-background-secondary-hover transition-colors rounded-xl"
                >
                  Maybe Later
                </button>
                <button
                  onClick={() => {
                    onUpgrade?.();
                    onClose();
                  }}
                  className="flex-1 px-4 py-3 bg-accent-600 text-text-white font-semibold hover:bg-accent-700 transition-colors"
                >
                  Upgrade Now
                </button>
              </>
            )}
          </div>

          {remainingPlays === 0 && (
            <p className="text-xs text-text-tertiary mt-4 font-inter">
              Your daily limit resets at midnight
            </p>
          )}
        </div>
      </div>
    </div>
  );
}