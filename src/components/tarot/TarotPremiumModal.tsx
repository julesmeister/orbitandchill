/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface TarotPremiumModalProps {
  showPremiumModal: boolean;
  setShowPremiumModal: (show: boolean) => void;
}

export default function TarotPremiumModal({ showPremiumModal, setShowPremiumModal }: TarotPremiumModalProps) {
  if (!showPremiumModal) return null;

  return (
    <div className="fixed inset-0 bg-text-primary bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-background-primary-default p-8 max-w-md w-full border border-separator-border rounded-2xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-background-primary-default border border-separator-border flex items-center justify-center mx-auto mb-4">
            ⭐
          </div>
          <h3 className="text-2xl font-bold mb-4 text-text-primary">Premium Feature</h3>
          <p className="text-text-secondary mb-6 font-inter">
            The Tarot Learning Game is a premium feature. Upgrade to access interactive card interpretation challenges, AI-powered feedback, and compete on the global leaderboard!
          </p>
          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-text-primary"></div>
              <span className="font-inter text-text-secondary">Learn all 78 tarot card meanings</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-text-primary"></div>
              <span className="font-inter text-text-secondary">Get personalized AI feedback on interpretations</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-text-primary"></div>
              <span className="font-inter text-text-secondary">Track your progress and accuracy</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-text-primary"></div>
              <span className="font-inter text-text-secondary">Compete on global leaderboard</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowPremiumModal(false)}
              className="flex-1 px-4 py-3 bg-background-primary-default text-text-primary border border-separator-border font-semibold hover:bg-accent-600 hover:text-text-white transition-all duration-300 font-inter rounded-xl"
            >
              Maybe Later
            </button>
            <button
              onClick={() => {
                setShowPremiumModal(false);
                // TODO: Navigate to premium upgrade page
              }}
              className="flex-1 px-4 py-3 bg-accent-600 text-text-white border border-separator-border font-semibold transition-all duration-300 font-inter rounded-xl"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}