/* eslint-disable @typescript-eslint/no-unused-vars */

import { Button } from "@/components/base/buttons/button";
import React from 'react';

interface EmptyStateProps {
  showAddNew: boolean;
  onAddNew?: () => void;
  onClose: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ showAddNew, onAddNew, onClose }) => {
  const handleAddNew = () => {
    if (onAddNew) {
      onAddNew();
      onClose();
    }
  };

  return (
    <div className="p-4 text-center">
      <div className="text-text-tertiary text-sm mb-2">No people added yet</div>
      {showAddNew && onAddNew && (
        <Button
          variant="ghost"
          size="small"
          onClick={handleAddNew}
        >
          Add your first person
        </Button>
      )}
    </div>
  );
};

export default EmptyState;