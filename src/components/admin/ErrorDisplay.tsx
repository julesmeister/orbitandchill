/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import React from 'react';

interface ErrorDisplayProps {
  eventsError?: string | null;
  analyticsError?: string | null;
  onRetry: () => void;
}

export default function ErrorDisplay({ 
  eventsError, 
  analyticsError, 
  onRetry 
}: ErrorDisplayProps) {
  const errorMessage = eventsError || analyticsError || 'Failed to load data';

  return (
    <div className="space-y-8">
      {/* Synapsas-style error display */}
      <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
        {/* Three-dot error indicator */}
        <div className="flex items-center justify-center space-x-2 mb-4">
          <div className="w-2 h-2 bg-text-primary [animation-delay:-0.3s] animate-pulse"></div>
          <div className="w-2 h-2 bg-text-primary [animation-delay:-0.15s] animate-pulse"></div>
          <div className="w-2 h-2 bg-text-primary animate-pulse"></div>
        </div>
        
        <div className="text-center">
          <h3 className=" text-lg font-bold text-text-primary mb-3">
            Data Loading Error
          </h3>
          <p className="font-inter text-text-secondary mb-4 text-sm leading-relaxed">
            {errorMessage}
          </p>
          <Button
            variant="primary"
            leadingIcon={RiRefreshLine}
            className="inline-flex"
            onClick={onRetry}
          >
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}