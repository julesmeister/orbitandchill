"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertDialog } from "@/components/base/modal/modal";

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  /** Only decides the variant now: a class with red, danger or error gives the danger variant. */
  confirmButtonClass?: string;
  onConfirm: () => void;
  onCancel: () => void;
  autoClose?: number; // Auto close after x seconds if no action
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmText = "Delete",
  cancelText = "Cancel",
  confirmButtonClass = "bg-red-600 hover:bg-red-700 text-text-white",
  onConfirm,
  onCancel,
  autoClose,
}: ConfirmationModalProps) {
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const handled = useRef(false);

  useEffect(() => {
    handled.current = false;
    setTimeLeft(isOpen && autoClose ? autoClose : null);
  }, [isOpen, autoClose]);

  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      handled.current = true;
      onCancel();
      return;
    }
    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, onCancel]);

  const danger = /red|danger|error/.test(confirmButtonClass);

  return (
    <AlertDialog
      isOpen={isOpen}
      isDismissable
      onOpenChange={(open) => {
        if (!open && !handled.current) {
          handled.current = true;
          onCancel();
        }
      }}
      title={title}
      description={message}
      variant={danger ? "danger" : "default"}
      confirmLabel={confirmText}
      cancelLabel={cancelText}
      onConfirm={() => {
        handled.current = true;
        onConfirm();
      }}
      onCancel={() => {
        handled.current = true;
        onCancel();
      }}
    >
      {timeLeft !== null ? <p className="text-caption-1-regular text-text-tertiary">Auto-cancel in {timeLeft}s</p> : null}
    </AlertDialog>
  );
}
