"use client";

import { useEffect, useRef, useState } from "react";
import { RiDeleteBinLine, RiErrorWarningLine, RiMoonLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";

interface HoraryConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  /** Seconds before the dialog cancels itself. Omit to keep it open. */
  autoClose?: number;
  tone?: "danger" | "moon" | "default";
}

export default function HoraryConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  autoClose,
  tone = "default",
}: HoraryConfirmDialogProps) {
  const [left, setLeft] = useState(autoClose || 0);
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    if (!isOpen || !autoClose) return undefined;
    let remaining = autoClose;
    setLeft(remaining);
    const id = window.setInterval(() => {
      remaining -= 1;
      setLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(id);
        cancelRef.current();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, autoClose]);

  if (!isOpen) return null;

  const Icon = tone === "danger" ? RiDeleteBinLine : tone === "moon" ? RiMoonLine : RiErrorWarningLine;

  return (
    <Modal
      isOpen
      isDismissable
      size="md"
      aria-label={title}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <ModalHeader title={title} icon={Icon} />
      <ModalBody>
        <p className="text-body-regular text-text-secondary">{message}</p>
      </ModalBody>
      <ModalFooter>
        {autoClose ? <span className="mr-auto self-center text-caption-1-regular text-text-tertiary">Closes in {Math.max(0, left)}s</span> : null}
        <Button variant="secondary" onClick={onCancel}>
          {cancelText}
        </Button>
        <Button
          variant={tone === "danger" ? "danger" : "primary"}
          onClick={() => {
            void onConfirm();
          }}
        >
          {confirmText}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
