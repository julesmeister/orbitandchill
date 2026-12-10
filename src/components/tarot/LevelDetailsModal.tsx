/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiCheckLine, RiLockLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { cx } from "@/utils/cx";
import { calculateLevelProgress, getPointsToNextLevel } from "./LevelBadge";

interface LevelDetailsModalProps {
  level: string;
  totalPoints: number;
  onClose: () => void;
}

const LEVEL_CONFIG = {
  novice: { name: "Novice", description: "Starting your tarot journey (0-2,499 points)" },
  apprentice: { name: "Apprentice", description: "Learning the basics (2,500-9,999 points)" },
  adept: { name: "Adept", description: "Strong foundation (10,000-24,999 points)" },
  master: { name: "Master", description: "Advanced practitioner (25,000-49,999 points)" },
  grandmaster: { name: "Grandmaster", description: "True tarot sage (50,000+ points)" },
  // Legacy support for old naming
  intermediate: { name: "Adept", description: "Strong foundation" },
  advanced: { name: "Adept", description: "Strong foundation" },
  expert: { name: "Master", description: "Advanced practitioner" },
};

const LEVEL_THRESHOLDS = [
  { name: "Novice", min: 0, max: 2499, level: "novice" },
  { name: "Apprentice", min: 2500, max: 9999, level: "apprentice" },
  { name: "Adept", min: 10000, max: 24999, level: "adept" },
  { name: "Master", min: 25000, max: 49999, level: "master" },
  { name: "Grandmaster", min: 50000, max: Infinity, level: "grandmaster" },
];

export default function LevelDetailsModal({ level, totalPoints, onClose }: LevelDetailsModalProps) {
  const normalizedLevel = level.toLowerCase();
  const levelConfig = LEVEL_CONFIG[normalizedLevel as keyof typeof LEVEL_CONFIG];
  const progressPercentage = calculateLevelProgress(totalPoints);
  const pointsToNext = getPointsToNextLevel(totalPoints);
  const isMaxLevel = normalizedLevel === "grandmaster";

  if (!levelConfig) {
    return null;
  }

  return (
    <Modal
      isOpen
      isDismissable
      size="md"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader title={levelConfig.name + " Level"} description="Your tarot mastery progression" />
      <ModalBody>
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-4">
              <div className="mb-1 text-body-2-regular text-text-tertiary">Total Points</div>
              <div className="text-title-1-semibold text-text-primary">{totalPoints.toLocaleString()}</div>
            </div>
            <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-4">
              <div className="mb-1 text-body-2-regular text-text-tertiary">{isMaxLevel ? "Max Level" : "Points to Next"}</div>
              <div className="text-title-1-semibold text-text-primary">{isMaxLevel ? "\u{1F3C6}" : pointsToNext.toLocaleString()}</div>
            </div>
          </div>
          {!isMaxLevel && (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-body-2-regular text-text-tertiary">Progress to Next Level</span>
                <span className="text-body-2-medium text-text-primary">{progressPercentage}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-background-tertiary-default">
                <div className="h-full rounded-full bg-accent-600 transition-all duration-500" style={{ width: progressPercentage + "%" }} />
              </div>
            </div>
          )}
        </div>

        <div className="mb-6">
          <h3 className="mb-3 text-body-semibold text-text-primary">Level Progression</h3>
          <div className="space-y-2">
            {LEVEL_THRESHOLDS.map((threshold) => {
              const isCurrentLevel = normalizedLevel === threshold.level;
              const isCompleted = totalPoints >= threshold.min;
              return (
                <div
                  key={threshold.level}
                  className={cx(
                    "flex items-center gap-3 rounded-xl border border-border-button-default p-3",
                    isCurrentLevel ? "bg-text-primary text-text-white" : isCompleted ? "text-text-primary" : "bg-background-secondary-default text-text-tertiary"
                  )}
                  style={isCompleted && !isCurrentLevel ? { backgroundColor: "var(--color-brand-green)" } : undefined}
                >
                  {isCompleted ? (
                    <RiCheckLine aria-hidden="true" className="size-6 shrink-0" />
                  ) : (
                    <RiLockLine aria-hidden="true" className="size-6 shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="text-body-semibold">{threshold.name}</div>
                    <div className="text-body-2-regular opacity-80">
                      {threshold.max === Infinity
                        ? threshold.min.toLocaleString() + "+ points"
                        : threshold.min.toLocaleString() + " - " + threshold.max.toLocaleString() + " points"}
                    </div>
                  </div>
                  {isCurrentLevel && !isMaxLevel && (
                    <div className="text-body-2-medium">
                      {(((totalPoints - threshold.min) / (threshold.max - threshold.min)) * 100).toFixed(0)}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
          <h4 className="mb-2 text-body-semibold text-text-primary">About {levelConfig.name}</h4>
          <p className="text-body-2-regular text-text-secondary">{levelConfig.description}</p>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="primary" className="w-full" onClick={onClose}>
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}
