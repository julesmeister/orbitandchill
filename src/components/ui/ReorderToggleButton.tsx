/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface ReorderToggleButtonProps {
  isReorderMode: boolean;
  onToggle: () => void;
  className?: string;
}

export const ReorderToggleButton: React.FC<ReorderToggleButtonProps> = ({
  isReorderMode,
  onToggle,
  className = ""
}) => (
  <button
    onClick={onToggle}
    className={`h-8 px-3 text-xs font-medium border transition-colors ${
      isReorderMode
        ? 'bg-text-primary text-text-white border-separator-border'
        : 'bg-background-primary-default text-text-primary border-border-button-default hover:bg-background-secondary-hover'
    } ${className}`}
  >
    {isReorderMode ? 'Done' : 'Reorder'}
  </button>
);