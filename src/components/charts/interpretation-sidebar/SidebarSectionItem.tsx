/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import type { InterpretationSection } from '@/store/chartStore';
import { RiDraggable, RiEyeLine, RiEyeOffLine, RiLockLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { Chip } from '@/components/base/badges/chip';
import { cx } from '@/utils/cx';

interface SidebarSectionItemProps {
  section: InterpretationSection;
  index: number;
  isReorderMode: boolean;
  isDragging: boolean;
  isDragOver: boolean;
  isAccessible: boolean;
  userIsPremium: boolean;
  features: any[];
  shouldShowFeature: (sectionId: string, isPremium: boolean) => boolean;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onClick: () => void;
  onToggleVisibility: (sectionId: string) => void;
}

export const SidebarSectionItem: React.FC<SidebarSectionItemProps> = ({
  section,
  index,
  isReorderMode,
  isDragging,
  isDragOver,
  isAccessible,
  userIsPremium,
  features,
  shouldShowFeature,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onClick,
  onToggleVisibility
}) => {
  return (
    <div
      draggable={isReorderMode}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cx(
        'flex items-center gap-2 rounded-xl border border-border-button-default bg-background-primary-default p-2 transition-colors',
        isReorderMode && 'cursor-move',
        isDragging && 'opacity-50',
        isDragOver && 'border-accent-500 bg-background-secondary-default',
      )}
    >
      {isReorderMode && <RiDraggable aria-hidden="true" className="size-5 shrink-0 text-foreground-icon-tertiary" />}
      <Button
        variant="ghost"
        className="h-auto min-w-0 flex-1 justify-start whitespace-normal p-2 text-start"
        onClick={onClick}
        aria-label={`${section.name}: ${section.description}`}
        aria-disabled={!isAccessible || isReorderMode}
      >
        <span className="flex items-start gap-3">
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background-secondary-default text-headline-medium">{section.icon}</span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-body-medium text-text-primary">{section.name}</span>
              {section.isPremium && features.length > 0 && !shouldShowFeature(section.id, userIsPremium) && (
                <Chip color="purple" variant="caption">PRO</Chip>
              )}
              {!isAccessible && features.length > 0 && <RiLockLine aria-label="Locked" className="size-4 text-foreground-icon-tertiary" />}
            </span>
            <span className="text-caption-1-regular text-text-secondary">{section.description}</span>
          </span>
        </span>
      </Button>
      {isReorderMode ? (
        <Chip color="soft" variant="caption">{index + 1}</Chip>
      ) : (
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={section.isVisible ? RiEyeLine : RiEyeOffLine}
          aria-label={`${section.isVisible ? 'Hide' : 'Show'} ${section.name}`}
          onClick={() => onToggleVisibility(section.id)}
        />
      )}
    </div>
  );
};