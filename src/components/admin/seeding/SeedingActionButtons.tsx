/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ComponentProps } from 'react';
import {
  RiChatNewLine,
  RiDeleteBinLine,
  RiEyeLine,
  RiEyeOffLine,
  RiFileTextLine,
  RiSparkling2Line,
} from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import { SpinnerIcon } from './seedingUi';

interface SeedingActionButtonsProps {
  // State props
  seedingInProgress: boolean;
  seedingProgress: number;
  pastedContent: string;
  scrapedContent: any[];
  previewContent: any[];
  aiApiKey: string;
  seedUsersInitialized: boolean;
  areConfigSectionsHidden: boolean;
  
  // Action handlers
  onProcessContent: () => void;
  onProcessWithAI: () => void;
  onExecuteSeeding: () => void;
  onClearAll: () => void;
  onToggleConfigSections: () => void;
  
  // Optional styling
  className?: string;
}

interface ActionButton {
  key: string;
  onClick: () => void;
  disabled: boolean;
  busy?: boolean;
  variant: ComponentProps<typeof Button>['variant'];
  icon: ComponentProps<typeof Button>['leadingIcon'];
  label: string;
}

export default function SeedingActionButtons({
  seedingInProgress,
  seedingProgress,
  pastedContent,
  scrapedContent,
  previewContent,
  aiApiKey,
  seedUsersInitialized,
  areConfigSectionsHidden,
  onProcessContent,
  onProcessWithAI,
  onExecuteSeeding,
  onClearAll,
  onToggleConfigSections,
  className = ""
}: SeedingActionButtonsProps) {
  const processing = seedingInProgress && seedingProgress < 60;
  const transforming = seedingInProgress && seedingProgress >= 60;
  const generating = seedingInProgress && previewContent.length > 0;

  const buttons: ActionButton[] = [
    {
      key: 'process',
      onClick: onProcessContent,
      disabled: seedingInProgress || !pastedContent.trim() || !seedUsersInitialized,
      busy: processing,
      variant: 'primary',
      icon: RiFileTextLine,
      label: processing ? 'Processing Content...' : 'Process Pasted Content',
    },
    {
      key: 'transform',
      onClick: onProcessWithAI,
      disabled: seedingInProgress || scrapedContent.length === 0 || !aiApiKey || !seedUsersInitialized,
      busy: transforming,
      variant: 'primary',
      icon: RiSparkling2Line,
      label: transforming ? 'AI Transforming...' : 'Transform with AI',
    },
    {
      key: 'generate',
      onClick: onExecuteSeeding,
      disabled: seedingInProgress || previewContent.length === 0 || !seedUsersInitialized,
      busy: generating,
      variant: 'primary',
      icon: RiChatNewLine,
      label: generating ? 'Creating Forum...' : 'Generate Forum',
    },
    {
      key: 'clear',
      onClick: onClearAll,
      disabled: seedingInProgress,
      variant: 'secondary',
      icon: RiDeleteBinLine,
      label: 'Clear All',
    },
    {
      key: 'config',
      onClick: onToggleConfigSections,
      disabled: seedingInProgress,
      variant: 'ghost',
      icon: areConfigSectionsHidden ? RiEyeLine : RiEyeOffLine,
      label: areConfigSectionsHidden ? 'Show Config' : 'Hide Config',
    },
  ];

  return (
    <div className={cx('flex flex-wrap gap-2', className)}>
      {buttons.map((button) => (
        <Button
          key={button.key}
          variant={button.variant}
          leadingIcon={button.busy ? SpinnerIcon : button.icon}
          onClick={button.onClick}
          disabled={button.disabled}
          aria-busy={button.busy || undefined}
        >
          {button.label}
        </Button>
      ))}
    </div>
  );
}
