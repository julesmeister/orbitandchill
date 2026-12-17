"use client";
import React, { useState, useEffect } from "react";
import { RiCloseLine, RiGoogleFill } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { User } from "@/types/user";
import { AUTH_CONFIG } from "@/config/auth";

interface GoogleSignInPromptProps {
  user: User | null;
  isAuthLoading: boolean;
  onGoogleSignIn: () => void;
  onDismiss: () => void;
}

const DISMISS_KEY = "google-signin-prompt-dismissed";

const GoogleSignInPrompt = React.memo(({
  user,
  isAuthLoading,
  onGoogleSignIn,
  onDismiss
}: GoogleSignInPromptProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!AUTH_CONFIG.features.autoPrompt.enabled) {
      return;
    }
    if (user && user.authProvider === "anonymous") {
      const hasSeenPrompt = AUTH_CONFIG.features.autoPrompt.rememberDismissal
        ? localStorage.getItem(DISMISS_KEY)
        : null;
      if (!hasSeenPrompt) {
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, AUTH_CONFIG.features.autoPrompt.delayMs);
        return () => clearTimeout(timer);
      }
    }
  }, [user]);

  const handleDismiss = () => {
    setIsVisible(false);
    if (AUTH_CONFIG.features.autoPrompt.rememberDismissal) {
      localStorage.setItem(DISMISS_KEY, "true");
    }
    onDismiss();
  };

  const handleSignIn = () => {
    setIsVisible(false);
    onGoogleSignIn();
  };

  if (!isVisible || !user || user.authProvider !== "anonymous") {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label="Save your charts"
      className="fixed end-4 top-20 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-dropdown"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-accent-50">
            <RiGoogleFill aria-hidden="true" className="size-4 text-accent-600" />
          </span>
          <h3 className="text-body-semibold text-text-primary">Save Your Charts</h3>
        </div>
        <Button variant="ghost" size="xs" iconOnly leadingIcon={RiCloseLine} aria-label="Dismiss" onClick={handleDismiss} />
      </div>
      <p className="mb-3 text-caption-1-regular text-text-secondary">
        Sign in with Google to save your natal charts, bookmark optimal timing events, and sync your astrological data across devices.
      </p>
      <div className="flex gap-2">
        <Button className="flex-1" leadingIcon={RiGoogleFill} disabled={isAuthLoading} onClick={handleSignIn}>
          {isAuthLoading ? "Signing in..." : "Sign in with Google"}
        </Button>
        <Button variant="secondary" onClick={handleDismiss}>
          Later
        </Button>
      </div>
    </div>
  );
});

GoogleSignInPrompt.displayName = "GoogleSignInPrompt";

export default GoogleSignInPrompt;
