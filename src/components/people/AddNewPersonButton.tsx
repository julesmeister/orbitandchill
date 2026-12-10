/* eslint-disable @typescript-eslint/no-unused-vars */

import React from 'react';
import { RiAddLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface AddNewPersonButtonProps {
  onAddNew: () => void;
  onClose: () => void;
}

const AddNewPersonButton: React.FC<AddNewPersonButtonProps> = ({ onAddNew, onClose }) => {
  const handleClick = () => {
    onAddNew();
    onClose();
  };

  return (
    <div className="border-t border-separator-border p-3">
      <Button
        variant="secondary"
        size="small"
        leadingIcon={RiAddLine}
        onClick={handleClick}
        className="w-full"
      >
        Add new person
      </Button>
    </div>
  );
};

export default AddNewPersonButton;