/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useStatusToastBridge } from './seedingUi';

export interface SeedingToastsContainerProps {
  // Reply management toast
  replyToastTitle: string;
  replyToastMessage: string;
  replyToastStatus: 'loading' | 'success' | 'error' | 'info';
  replyToastVisible: boolean;
  onHideReplyToast: () => void;
  
  // Main seeding operations toast
  seedingToastTitle: string;
  seedingToastMessage: string;
  seedingToastStatus: 'loading' | 'success' | 'error' | 'info';
  seedingToastVisible: boolean;
  onHideSeedingToast: () => void;
  
  // Main toast notifications (with custom styling)
  mainToastTitle: string;
  mainToastMessage: string;
  mainToastStatus: 'loading' | 'success' | 'error' | 'info';
  mainToastVisible: boolean;
  onHideMainToast: () => void;
}

/** Routes the three seeding toast channels to the global BoardUI Toaster. */
export default function SeedingToastsContainer({
  replyToastTitle,
  replyToastMessage,
  replyToastStatus,
  replyToastVisible,
  onHideReplyToast,
  seedingToastTitle,
  seedingToastMessage,
  seedingToastStatus,
  seedingToastVisible,
  onHideSeedingToast,
  mainToastTitle,
  mainToastMessage,
  mainToastStatus,
  mainToastVisible,
  onHideMainToast
}: SeedingToastsContainerProps) {
  useStatusToastBridge({
    title: replyToastTitle,
    message: replyToastMessage,
    status: replyToastStatus,
    isVisible: replyToastVisible,
    onHide: onHideReplyToast,
    duration: replyToastStatus === 'success' ? 3000 : 0,
  });

  useStatusToastBridge({
    title: seedingToastTitle,
    message: seedingToastMessage,
    status: seedingToastStatus,
    isVisible: seedingToastVisible,
    onHide: onHideSeedingToast,
    duration: seedingToastStatus === 'success' ? 5000 : 0,
  });

  useStatusToastBridge({
    title: mainToastTitle,
    message: mainToastMessage,
    status: mainToastStatus,
    isVisible: mainToastVisible,
    onHide: onHideMainToast,
  });

  return null;
}