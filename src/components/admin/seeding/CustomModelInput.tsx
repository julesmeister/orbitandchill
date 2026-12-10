/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from "@/components/base/buttons/button";
import React from 'react';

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
    <div className="flex gap-2">
      <input
        type="text"
        value={customModel}
        onChange={(e) => setCustomModel(e.target.value)}
        placeholder="e.g., anthropic/claude-3-sonnet:beta"
        className="flex-1 p-2 border border-border-button-default text-sm rounded-xl"
        onKeyPress={(e) => e.key === 'Enter' && onAddModel()}
      />
      <Button
        variant="primary"
        size="small"
        onClick={onAddModel}
        disabled={!customModel.trim()}
      >
        Add
      </Button>
      <Button
        variant="primary"
        size="small"
        onClick={onCancel}
      >
        Cancel
      </Button>
    </div>
  );
}