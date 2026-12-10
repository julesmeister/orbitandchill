/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { Button } from "@/components/base/buttons/button";

interface DiscussionsErrorStateProps {
  error: string;
  onRetry?: () => void;
}

export default function DiscussionsErrorState({ error, onRetry }: DiscussionsErrorStateProps) {
  return (
    <div className="min-h-screen bg-background-full p-4">
      <section className="mx-auto max-w-3xl py-16">
        <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center shadow-xs">
          <h1 className="mb-4 text-title-1-semibold text-text-primary">
            Explore discussions
          </h1>
          <p className="text-body-regular text-text-error-primary">
            Error loading discussions: {error}
          </p>
          {onRetry && (
            <Button
              variant="primary"
              className="mt-4"
              onClick={onRetry}
            >
              Try Again
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}