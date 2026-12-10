/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import type { Key } from 'react-aria-components';
import { AI_PROVIDERS } from '@/hooks/useAIConfiguration';
import { Select, SelectItem } from '@/components/base/select/select';

interface ProviderSelectorProps {
  aiProvider: string;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
}

const PROVIDER_OPTIONS = AI_PROVIDERS.map((provider) => ({ id: provider.id, name: provider.name }));

const ProviderSelector: React.FC<ProviderSelectorProps> = ({
  aiProvider,
  onProviderChange,
  onModelChange,
}) => {
  // Model reset on provider change lives in the parent, which knows whether
  // the saved configuration has finished loading.
  const handleSelectionChange = (key: Key | null) => {
    if (key != null && key !== aiProvider) onProviderChange(String(key));
  };

  return (
    <Select
      label="AI Provider"
      placeholder="Select AI Provider"
      selectedKey={aiProvider || null}
      onSelectionChange={handleSelectionChange}
      className="w-full"
    >
      {PROVIDER_OPTIONS.map((provider) => (
        <SelectItem key={provider.id} id={provider.id} textValue={provider.name}>
          {provider.name}
        </SelectItem>
      ))}
    </Select>
  );
};

export default ProviderSelector;
