/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { RiErrorWarningLine, RiRefreshLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import { PANEL_CLASS } from './overview/AdminPanel';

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
    <div
      role="alert"
      className={cx(PANEL_CLASS, 'flex flex-col items-center gap-4 border-border-error-default px-6 py-10 text-center')}
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-background-secondary-default">
        <RiErrorWarningLine aria-hidden className="size-6 text-foreground-icon-error" />
      </span>
      <div className="flex max-w-md flex-col gap-1">
        <h3 className="text-headline-medium text-text-primary">Data Loading Error</h3>
        <p className="text-body-regular text-text-secondary">{errorMessage}</p>
      </div>
      <Button variant="primary" leadingIcon={RiRefreshLine} onClick={onRetry}>
        Try Again
      </Button>
    </div>
  );
}
