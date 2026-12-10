/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import * as React from "react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { AstrologicalEvent } from "../../utils/astrologicalEventDetection";
import { getEventInterpretation } from "../../utils/astrological/eventInterpretations";
import { EVENT_TYPE_COLORS } from "../../utils/astrological/eventData";

interface EventModalProps {
  event: AstrologicalEvent;
  isOpen: boolean;
  onClose: () => void;
}

const formatLong = (date: Date) =>
  date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

const formatDuration = (duration?: AstrologicalEvent["duration"]) => {
  if (!duration) return "";
  const parts: string[] = [];
  if (duration.years) parts.push(duration.years + " year" + (duration.years > 1 ? "s" : ""));
  if (duration.months) parts.push(duration.months + " month" + (duration.months > 1 ? "s" : ""));
  if (duration.weeks) parts.push(duration.weeks + " week" + (duration.weeks > 1 ? "s" : ""));
  if (duration.days) parts.push(duration.days + " day" + (duration.days > 1 ? "s" : ""));
  if (duration.hours) parts.push(duration.hours + " hour" + (duration.hours > 1 ? "s" : ""));
  return parts.join(", ");
};

function AdviceCard({
  title,
  items,
  tint,
  className = "border-border-button-default",
  titleClass = "text-text-primary",
  bulletClass = "text-text-primary",
}: {
  title: string;
  items: ReadonlyArray<string>;
  tint?: string;
  className?: string;
  titleClass?: string;
  bulletClass?: string;
}) {
  return (
    <div className={"rounded-2xl border p-4 " + className} style={tint ? { backgroundColor: tint } : undefined}>
      <h4 className={"mb-3 text-body-semibold " + titleClass}>{title}</h4>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start text-body-2-regular text-text-secondary">
            <span className={"me-2 " + bulletClass}>&bull;</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TextCard({ title, text, tint }: { title: string; text: string; tint: string }) {
  return (
    <div className="rounded-2xl border border-border-button-default p-4" style={{ backgroundColor: tint }}>
      <h4 className="mb-2 text-body-semibold text-text-primary">{title}</h4>
      <p className="text-body-2-regular text-text-secondary">{text}</p>
    </div>
  );
}

export default function EventModal({ event, isOpen, onClose }: EventModalProps) {
  if (!isOpen) return null;

  const interpretation = getEventInterpretation(event.type, event.name, event.description);

  return (
    <Modal
      isOpen
      isDismissable
      size="xl"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader title={(event.emoji ? event.emoji + " " : "") + event.name} description={event.description} />
      <ModalBody>
        <div className="mb-4 h-1.5 rounded-full" style={{ backgroundColor: EVENT_TYPE_COLORS[event.type] }} />

        <div className="grid grid-cols-2 gap-4 border-b border-separator-border pb-6 md:grid-cols-4">
          <div>
            <span className="text-body-semibold text-text-primary">Date:</span>
            <div className="text-body-2-regular text-text-secondary">{formatLong(event.date)}</div>
          </div>
          <div>
            <span className="text-body-semibold text-text-primary">Rarity:</span>
            <div className="text-body-2-regular capitalize text-text-secondary">{event.rarity}</div>
          </div>
          {event.duration && (
            <div>
              <span className="text-body-semibold text-text-primary">Duration:</span>
              <div className="text-body-2-regular text-text-secondary">{formatDuration(event.duration)}</div>
            </div>
          )}
          {event.endDate && (
            <div>
              <span className="text-body-semibold text-text-primary">Until:</span>
              <div className="text-body-2-regular text-text-secondary">{formatLong(event.endDate)}</div>
            </div>
          )}
        </div>

        <div className="mt-4">
          <span className="text-body-semibold text-text-primary">Impact:</span>
          <p className="mt-1 text-body-2-regular text-text-secondary">{event.impact}</p>
        </div>

        {interpretation ? (
          <div className="mt-6 space-y-6">
            <div className="text-center">
              <h3 className="mb-2 text-title-1-semibold text-text-primary">{interpretation.title}</h3>
              <p className="text-body-regular text-text-secondary">{interpretation.subtitle}</p>
            </div>

            <div className="rounded-2xl border border-border-button-default bg-background-secondary-default p-6">
              <p className="text-body-regular text-text-primary">{interpretation.description}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <TextCard title="Overview" text={interpretation.advice.overview} tint="var(--color-brand-sky)" />
              <TextCard title="Energy" text={interpretation.advice.energy} tint="var(--color-brand-lavender)" />
            </div>
            <TextCard title="Timing" text={interpretation.advice.timing} tint="var(--color-brand-yellow)" />

            <div className="grid gap-4 md:grid-cols-2">
              <AdviceCard title="What To Do" items={interpretation.advice.dos} tint="var(--color-brand-green)" titleClass="text-state-success-text" bulletClass="text-state-success-text" />
              <AdviceCard title="What To Avoid" items={interpretation.advice.donts} className="border-border-error-default bg-background-tertiary-error" titleClass="text-text-error-primary" bulletClass="text-text-error-primary" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <AdviceCard title="Opportunities" items={interpretation.advice.opportunities} tint="var(--color-brand-green)" />
              <AdviceCard title="Warnings" items={interpretation.advice.warnings} tint="var(--color-brand-yellow)" />
            </div>

            {(interpretation.advice.rituals || interpretation.advice.affirmations) && (
              <div className="grid gap-4 md:grid-cols-2">
                {interpretation.advice.rituals && (
                  <AdviceCard title="Rituals & Practices" items={interpretation.advice.rituals} tint="var(--color-brand-lavender)" />
                )}
                {interpretation.advice.affirmations && (
                  <AdviceCard title="Affirmations" items={interpretation.advice.affirmations} tint="var(--color-brand-pink)" />
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-border-button-default bg-background-secondary-default p-8 text-center">
            <h3 className="mb-2 text-title-3-semibold text-text-primary">General Guidance</h3>
            <p className="mb-4 text-body-regular text-text-secondary">
              While we do not have specific interpretations for this event yet, here is what we know:
            </p>
            <div className="mx-auto max-w-2xl text-start">
              <p className="mb-4 text-body-regular text-text-primary">
                <strong>Impact:</strong> {event.impact}
              </p>
              <p className="text-body-2-regular text-text-secondary">
                This {event.rarity} astrological event offers an opportunity to attune to cosmic rhythms and work with the natural flow of planetary energies. Pay attention to themes related to this event and how they manifest in your life during this period.
              </p>
            </div>
          </div>
        )}
      </ModalBody>
      <ModalFooter>
        <p className="me-auto hidden text-body-2-regular text-text-secondary md:block">
          Use this guidance mindfully and trust your own intuition
        </p>
        <Button variant="primary" onClick={onClose}>
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}
