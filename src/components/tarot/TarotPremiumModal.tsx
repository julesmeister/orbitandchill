/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import React from 'react';

interface TarotPremiumModalProps {
  showPremiumModal: boolean;
  setShowPremiumModal: (show: boolean) => void;
}

export default function TarotPremiumModal({ showPremiumModal, setShowPremiumModal }: TarotPremiumModalProps) {
  if (!showPremiumModal) return null;

  return (
    <Modal
      isOpen
      isDismissable
      size="md"
      onOpenChange={(open) => {
        if (!open) setShowPremiumModal(false);
      }}
    >
      <ModalHeader
        title="Premium Feature"
        description="The Tarot Learning Game is a premium feature. Upgrade to access interactive card interpretation challenges, AI-powered feedback, and compete on the global leaderboard!"
      />
      <ModalBody>
        <div className="mb-4 text-center text-4xl">{"\u2B50"}</div>
        <ul className="space-y-3">
          <li className="flex items-center gap-2 text-body-2-regular text-text-secondary"><span aria-hidden="true" className="size-2 rounded-full bg-text-primary" />Learn all 78 tarot card meanings</li>
          <li className="flex items-center gap-2 text-body-2-regular text-text-secondary"><span aria-hidden="true" className="size-2 rounded-full bg-text-primary" />Get personalized AI feedback on interpretations</li>
          <li className="flex items-center gap-2 text-body-2-regular text-text-secondary"><span aria-hidden="true" className="size-2 rounded-full bg-text-primary" />Track your progress and accuracy</li>
          <li className="flex items-center gap-2 text-body-2-regular text-text-secondary"><span aria-hidden="true" className="size-2 rounded-full bg-text-primary" />Compete on global leaderboard</li>
        </ul>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={() => setShowPremiumModal(false)}>
          Maybe Later
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            setShowPremiumModal(false);
            // TODO: Navigate to premium upgrade page
          }}
        >
          Upgrade Now
        </Button>
      </ModalFooter>
    </Modal>
  );
}