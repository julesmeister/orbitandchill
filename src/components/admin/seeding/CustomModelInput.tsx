/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { Button } from "@/components/base/buttons/button";
import { Input } from '@/components/base/input/input';

interface CustomModelInputProps {
  customModel: string;
  setCustomModel: (model: string) => void;
  onAddModel: () => void;
  onCancel: () => void;
}

export default function CustomModelInput({
  customModel,
  setCustomModel,
  onAddModel,
  onCancel
}: CustomModelInputProps) {
  return (
    <div className="flex items-end gap-2">
      <Input
        label="Add Custom Model"
        value={customModel}
        onChange={setCustomModel}
        placeholder="e.g., anthropic/claude-3-sonnet:beta"
        onKeyDown={(e) => {
          if (e.key === 'Enter') onAddModel();
        }}
        className="min-w-0 flex-1"
      />
      <Button variant="primary" onClick={onAddModel} disabled={!customModel.trim()}>
        Add
      </Button>
      <Button variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}
