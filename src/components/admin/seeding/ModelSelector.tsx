/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useId, useMemo } from 'react';
import type { Key } from 'react-aria-components';
import { RiAddLine, RiDeleteBinLine } from '@remixicon/react';
import { Button } from "@/components/base/buttons/button";
import { Label } from '@/components/base/input/label';
import { Select, SelectItem } from '@/components/base/select/select';

interface ModelOption {
  value: string;
  label: string;
  isCustom: boolean;
  customModelId?: string;
}

interface ModelSelectorProps {
  availableModels: string[];
  customModels: Array<{
    id: string;
    modelName: string;
    displayName: string;
    providerId: string;
  }>;
  aiProvider: string;
  aiModel: string;
  onModelChange: (model: string) => void;
  onDeleteCustomModel: (modelId: string, modelName: string) => void;
  onShowCustomModel: () => void;
}

export default function ModelSelector({
  availableModels,
  customModels,
  aiProvider,
  aiModel,
  onModelChange,
  onDeleteCustomModel,
  onShowCustomModel
}: ModelSelectorProps) {
  const modelOptions = useMemo<ModelOption[]>(
    () =>
      Array.from(new Set(availableModels)).map((model) => {
        const customModel = customModels.find(cm => cm.modelName === model && cm.providerId === aiProvider);
        return {
          value: model,
          label: customModel
            ? `${customModel.displayName} (custom)`
            : (model.includes('/') ? model.split('/')[1].replace(':free', '') : model),
          isCustom: !!customModel,
          customModelId: customModel?.id,
        };
      }),
    [availableModels, customModels, aiProvider],
  );

  const labelId = useId();
  // Keep a saved model that is not in the provider list visible in the trigger.
  const options = useMemo<ModelOption[]>(
    () =>
      aiModel && !modelOptions.some((option) => option.value === aiModel)
        ? [...modelOptions, { value: aiModel, label: aiModel, isCustom: false }]
        : modelOptions,
    [modelOptions, aiModel],
  );
  const selectedOption = options.find((option) => option.value === aiModel);
  const hasSelected = !!selectedOption;

  const handleSelectionChange = (key: Key | null) => {
    if (key != null) onModelChange(String(key));
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <Label id={labelId}>Model</Label>
        <Button variant="ghost" size="xs" leadingIcon={RiAddLine} onClick={onShowCustomModel}>
          Add Custom Model
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Select
          aria-labelledby={labelId}
          placeholder="Select Model"
          selectedKey={hasSelected ? aiModel : null}
          onSelectionChange={handleSelectionChange}
          className="min-w-0 flex-1"
        >
          {options.map((option) => (
            <SelectItem key={option.value} id={option.value} textValue={option.label}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
        {selectedOption?.isCustom && selectedOption.customModelId && (
          <Button
            variant="secondary"
            iconOnly
            leadingIcon={RiDeleteBinLine}
            aria-label={`Delete custom model ${selectedOption.label}`}
            title="Delete custom model"
            onClick={() => onDeleteCustomModel(selectedOption.customModelId!, selectedOption.value)}
          />
        )}
      </div>
    </div>
  );
}
