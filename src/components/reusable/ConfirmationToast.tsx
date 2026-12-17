/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { RiErrorWarningLine } from "@remixicon/react";
import { cx } from "@/utils/cx";
import React, { useEffect, useState } from 'react';

interface ConfirmationToastProps {
  title: string;
  message: string;
  isVisible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmButtonColor?: 'red' | 'green' | 'blue';
}

export default function ConfirmationToast({ 
  title,
  message, 
  isVisible, 
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmButtonColor = "red"
}: ConfirmationToastProps) {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
    } else {
      // Delay unmounting to allow exit animation
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  if (!shouldRender) return null;

  const handleConfirm = () => {
    onConfirm();
    onCancel(); // Hide the toast
  };

  return (
    <div className="fixed bottom-4 end-4 z-[9999]">
      <div 
        role="alert"
        className={cx("w-full max-w-md rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-5 shadow-dropdown transition-all duration-300 ease-out", isVisible ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0")}
      >
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
            {/* Warning icon */}
            <div className="flex-shrink-0">
              <RiErrorWarningLine aria-hidden="true" className="size-6 text-text-error-primary" />
            </div>
            
            {/* Title */}
            <div className="flex-1 min-w-0">
              <h3 className="text-headline-semibold text-text-primary">
                {title}
              </h3>
            </div>
          </div>

          {/* Message */}
          <div className="mb-5">
            <p className="text-body-2-regular text-text-secondary">
              {message}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              size="small"
              onClick={onCancel}
            >
              {cancelText}
            </Button>
            <Button
              variant={confirmButtonColor === "red" ? "danger" : "primary"}
              size="small"
              onClick={handleConfirm}
            >
              {confirmText}
            </Button>
          </div>
        </div>
    </div>
  );
}