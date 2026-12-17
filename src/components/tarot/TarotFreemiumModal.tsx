/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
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
    <Modal
      isOpen
      isDismissable
      size="md"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader
        title={remainingPlays > 0 ? "Welcome to Tarot Learning!" : "Daily Limit Reached"}
        description={remainingPlays > 0 ? "Practice interpreting tarot cards with AI-powered scenarios. Free users get 1 interpretation per day." : "Come back tomorrow for another free interpretation, or upgrade to premium for unlimited access!"}
      />
      <ModalBody>
        <div className="text-center">
          <div className="mb-4 text-6xl">{remainingPlays > 0 ? "\u{1F52E}" : "\u23F0"}</div>
          {remainingPlays > 0 ? (
            <div className="mb-6 rounded-2xl border border-border-button-default bg-accent-50 p-4">
              <p className="text-body-regular text-text-primary">
                <strong>Free Daily Limit:</strong> You can play <strong>{remainingPlays}</strong> more interpretation{remainingPlays !== 1 ? "s" : ""} today!
              </p>
            </div>
          ) : (
            <div className="mb-6 rounded-2xl border border-border-button-default p-4" style={{ backgroundColor: "var(--color-brand-yellow)" }}>
              <p className="text-body-regular text-text-primary">
                You have used your <strong>1 free interpretation</strong> for today.
              </p>
              <p className="mt-2 text-body-2-regular text-text-primary">Reset in approximately {formatResetTime()}</p>
            </div>
          )}
          <div className="border-t border-separator-border pt-6 text-start">
            <h3 className="mb-3 text-body-semibold text-text-primary">Premium Benefits</h3>
            <ul className="space-y-2 text-body-2-regular text-text-secondary">
              <li className="flex items-center gap-2"><span className="text-state-success-text">&#10003;</span>Unlimited daily interpretations</li>
              <li className="flex items-center gap-2"><span className="text-state-success-text">&#10003;</span>Access to full leaderboard rankings</li>
              <li className="flex items-center gap-2"><span className="text-state-success-text">&#10003;</span>Advanced card mastery tracking</li>
              <li className="flex items-center gap-2"><span className="text-state-success-text">&#10003;</span>Future: 3-card and Celtic Cross spreads</li>
            </ul>
          </div>
          {remainingPlays === 0 && (
            <p className="mt-4 text-caption-1-regular text-text-tertiary">Your daily limit resets at midnight</p>
          )}
        </div>
      </ModalBody>
      <ModalFooter>
        {remainingPlays > 0 ? (
          <>
            <Button
              variant="secondary"
              onClick={() => {
                onUpgrade?.();
                onClose();
              }}
            >
              Upgrade
            </Button>
            <Button variant="primary" onClick={onClose}>
              Start Playing
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Maybe Later
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onUpgrade?.();
                onClose();
              }}
            >
              Upgrade Now
            </Button>
          </>
        )}
      </ModalFooter>
    </Modal>
  );
}