/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiDeleteBin6Line, RiErrorWarningLine, RiEye2Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import React from 'react';
import { Callout } from '../seedingUi';

interface PreviewHeaderProps {
  hasReplies: boolean;
  onClearAllReplies?: () => void;
}

const PreviewHeader: React.FC<PreviewHeaderProps> = ({ hasReplies, onClearAllReplies }) => {
  return (
    <header className="flex flex-col gap-3 border-b border-separator-border px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default">
            <RiEye2Line className="size-5 text-foreground-icon-secondary" aria-hidden />
          </span>
          <h2 className="text-headline-medium text-text-primary">AI-Processed Content Preview</h2>
        </div>
        <div className="flex items-center gap-3">
          {onClearAllReplies && hasReplies && (
            <Button
              variant="danger"
              size="small"
              leadingIcon={RiDeleteBin6Line}
              onClick={onClearAllReplies}
              title="Clear all accumulated replies"
            >
              Clear Replies
            </Button>
          )}
          <Chip variant="caption" color="yellow" className="gap-1.5">
            <StatusDot color="yellow" halo={false} />
            Preview mode
          </Chip>
        </div>
      </div>
      <Callout tone="warning" icon={RiErrorWarningLine} title="This is a temporary workspace">
        Add/remove replies as needed · Replies scheduled with random delays (1h-7d) · Click &quot;Generate Forum&quot; to save to database
      </Callout>
    </header>
  );
};

export default PreviewHeader;
