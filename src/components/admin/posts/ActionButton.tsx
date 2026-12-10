/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from 'react';
import type { ComponentType } from 'react';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';

type IconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

interface ActionButtonProps {
  onClick?: () => void;
  href?: string;
  title: string;
  variant: 'view' | 'pin' | 'edit' | 'delete';
  icon: IconComponent;
  isActive?: boolean;
  className?: string;
  label?: string;
}

const VARIANT_CLASSES: Record<ActionButtonProps['variant'], string> = {
  view: '',
  pin: '',
  edit: '',
  delete: 'hover:text-text-error-primary hover:border-border-error-default'
};

function ActionButton({
  onClick,
  href,
  title,
  variant,
  icon,
  isActive,
  className,
  label
}: ActionButtonProps) {
  const classes = cx(
    'text-foreground-icon-secondary hover:text-text-primary',
    VARIANT_CLASSES[variant],
    isActive && 'border-transparent bg-button-ghost-background text-button-ghost-foreground hover:border-transparent hover:bg-button-ghost-hover hover:text-button-ghost-foreground',
    className
  );
  const accessibleName = label && label !== title ? `${label}: ${title}` : title;

  if (href) {
    return (
      <ButtonLink
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        variant="secondary"
        size="small"
        iconOnly
        leadingIcon={icon}
        aria-label={accessibleName}
        title={title}
        className={classes}
      />
    );
  }

  return (
    <Button
      variant="secondary"
      size="small"
      iconOnly
      leadingIcon={icon}
      aria-label={accessibleName}
      aria-pressed={isActive}
      title={title}
      onClick={onClick}
      className={classes}
    />
  );
}

export default memo(ActionButton);
