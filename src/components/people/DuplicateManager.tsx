/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { RiErrorWarningLine, RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { AlertDialog, Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { toast } from "@/components/base/toast/toast";
import type { Person } from "@/types/people";
import { getRelationshipDisplay } from "@/utils/formatters/relationshipFormatters";

interface DuplicateManagerProps {
  duplicateGroups: Person[][];
  userId?: string;
  onDelete: (person: Person) => Promise<void>;
}

export default function DuplicateManager({ duplicateGroups, userId, onDelete }: DuplicateManagerProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [personToRemove, setPersonToRemove] = useState<Person | null>(null);

  if (duplicateGroups.length === 0 && !personToRemove) return null;

  return (
    <>
      {duplicateGroups.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border bg-background-secondary-default p-3">
          <div className="flex items-center gap-2 text-body-2-medium text-text-primary">
            <RiErrorWarningLine aria-hidden="true" className="size-4 text-foreground-icon-secondary" />
            Possible duplicates found
          </div>
          <Button variant="secondary" size="small" onClick={() => setReviewOpen(true)}>Review</Button>
        </div>
      )}
      <Modal isOpen={reviewOpen} onOpenChange={setReviewOpen} size="lg">
        <ModalHeader title="Review possible duplicates" description="These saved people have the same name and birth details. Compare each record before removing it." />
        <ModalBody>
          <div className="flex flex-col gap-4">
            {duplicateGroups.map((group) => (
              <section key={group.map((person) => person.id).join(":")} className="flex flex-col gap-2">
                <h3 className="text-body-semibold text-text-primary">{group[0].name}</h3>
                {group.map((person) => (
                  <div key={person.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border-button-default bg-background-primary-default p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-body-medium text-text-primary">{getRelationshipDisplay(person.relationship)}</span>
                        {person.isDefault && <Chip color="blue" variant="caption">Default</Chip>}
                        {person.userId !== userId && <Chip color="soft" variant="caption">Not owned</Chip>}
                      </div>
                      <p className="text-body-2-regular text-text-secondary" dir="auto">
                        {person.birthData.dateOfBirth} · {person.birthData.timeOfBirth} · {person.birthData.locationOfBirth}
                      </p>
                      <p className="break-all text-caption-1-regular text-text-tertiary">Record ID: {person.id}</p>
                      <p className="text-caption-1-regular text-text-tertiary">
                        Added {Number.isNaN(person.createdAt.getTime()) ? "date unavailable" : person.createdAt.toLocaleString()}
                      </p>
                      {person.notes && <p className="mt-1 break-words text-body-2-regular text-text-secondary" dir="auto">{person.notes}</p>}
                    </div>
                    {person.userId === userId && (
                      <Button variant="secondary" size="small" leadingIcon={RiDeleteBinLine} onClick={() => { setReviewOpen(false); setPersonToRemove(person); }}>
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </section>
            ))}
          </div>
        </ModalBody>
        <ModalFooter><Button variant="secondary" onClick={() => setReviewOpen(false)}>Close</Button></ModalFooter>
      </Modal>
      <AlertDialog
        isOpen={Boolean(personToRemove)}
        onOpenChange={(open) => {
          if (!open) setPersonToRemove(null);
        }}
        title="Remove this saved person?"
        description={personToRemove ? `Remove ${personToRemove.name} (${getRelationshipDisplay(personToRemove.relationship)}, record ${personToRemove.id})? ${personToRemove.isDefault ? "This is your default person. " : ""}Other records will remain. This cannot be undone.` : ""}
        confirmLabel="Remove person"
        pendingLabel="Removing..."
        onCancel={() => { setPersonToRemove(null); setReviewOpen(true); }}
        onConfirm={async () => {
          if (!personToRemove || personToRemove.userId !== userId) {
            toast.error("You can only remove your own saved people.");
            throw new Error("Cannot remove a person owned by another user");
          }
          try {
            await onDelete(personToRemove);
            toast.success("Saved person removed");
          } catch (error) {
            console.error("Failed to remove duplicate person:", error);
            toast.error("Failed to remove the saved person. Please try again.");
            throw error;
          }
        }}
      />
    </>
  );
}
