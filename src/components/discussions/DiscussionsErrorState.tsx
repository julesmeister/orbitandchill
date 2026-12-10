/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { Button } from "@/components/base/buttons/button";

interface DiscussionsErrorStateProps {
  error: string;
  onRetry?: () => void;
}

export default function DiscussionsErrorState({ error, onRetry }: DiscussionsErrorStateProps) {
  return (
    <div className="bg-background-primary-default min-h-screen">
      <section className="px-[5%] py-16">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className=" text-5xl md:text-6xl font-bold text-text-primary mb-6">
            Astrology Discussions
          </h1>
          <p className=" text-xl text-text-error-primary leading-relaxed max-w-3xl mx-auto">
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