/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiTimeLine } from "@remixicon/react";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import UserActivityTimeline from "../UserActivityTimeline";

interface UserActivityModalProps {
  userId: string | null;
  onClose: () => void;
}

export default function UserActivityModal({ userId, onClose }: UserActivityModalProps) {
  if (!userId) return null;

  return (
    <Modal
      isOpen
      size="lg"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader title="Activity Timeline" icon={RiTimeLine} />
      <ModalBody className="max-h-[70vh]">
        <UserActivityTimeline userId={userId} isOpen onClose={onClose} />
      </ModalBody>
    </Modal>
  );
}
