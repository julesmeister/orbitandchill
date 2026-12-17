/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { RiCheckLine, RiInformationLine } from '@remixicon/react';
import { Callout } from './seedingUi';

interface AICapabilitiesInfoProps {
  aiProvider: string;
}

const CAPABILITIES = [
  'Rephrase content to make it unique',
  'Reorganize thoughts for better flow',
  'Assign content to user personas',
  'Generate relevant categories and tags',
  'Create natural discussion threading',
];

const AICapabilitiesInfo: React.FC<AICapabilitiesInfoProps> = ({ aiProvider }) => {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-background-secondary-default p-4">
      <h3 className="text-body-medium text-text-primary">AI Will:</h3>
      <ul className="flex flex-col gap-1.5">
        {CAPABILITIES.map((capability) => (
          <li key={capability} className="flex items-center gap-2 text-body-2-regular text-text-secondary">
            <RiCheckLine className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
            {capability}
          </li>
        ))}
      </ul>
      {aiProvider === 'deepseek' && (
        <Callout tone="info" icon={RiInformationLine} title="DeepSeek R1 Distill Llama 70B">
          Free tier available via OpenRouter. Get your API key at <span dir="ltr">openrouter.ai</span>
        </Callout>
      )}
    </div>
  );
};

export default AICapabilitiesInfo;
