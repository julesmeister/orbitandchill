/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { memo } from 'react';
import type { ComponentType } from 'react';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';

type IconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

interface ToolbarButtonProps {
  onClick: () => void;
  icon: IconComponent;
  title: string;
  /** Toggle state; leave undefined for plain actions so no aria-pressed is set. */
  isActive?: boolean;
  disabled?: boolean;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  onClick,
  icon,
  title,
  isActive,
  disabled = false
}) => (
  <Button
    variant="ghost"
    size="small"
    iconOnly
    leadingIcon={icon}
    aria-label={title}
    title={title}
    aria-pressed={isActive}
    disabled={disabled}
    onClick={onClick}
    // Keep the editor selection when clicking toolbar buttons
    onMouseDown={(e) => e.preventDefault()}
    className={cx(
      !isActive &&
        'bg-transparent text-foreground-icon-secondary hover:bg-background-secondary-hover hover:text-text-primary active:bg-background-tertiary-default disabled:bg-transparent disabled:text-text-disabled'
    )}
  />
);

export default memo(ToolbarButton);
