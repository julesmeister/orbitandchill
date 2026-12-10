/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from "@/components/base/buttons/button";
import React from 'react';

interface HoraryTimeSubmitButtonProps {
  isFormValid: boolean;
  onCancel: () => void;
}

const HoraryTimeSubmitButton = React.memo(({
  isFormValid,
  onCancel
}: HoraryTimeSubmitButtonProps) => (
  <div className="grid grid-cols-2 gap-0">
    <Button
      variant="ghost"
      className="relative"
      type="button"
      onClick={onCancel}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-200/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
      <span className="relative group-hover:text-text-white transition-colors duration-300">Cancel</span>
    </Button>
    <Button
      variant={!isFormValid ? "ghost" : "primary"}
      className="relative"
      type="submit"
      disabled={!isFormValid}
    >
      {isFormValid && (
      <div className="absolute inset-0 bg-gradient-to-l from-transparent via-green-200/20 to-transparent translate-x-[100%] group-hover:translate-x-[-100%] transition-transform duration-700"></div>
      )}
      <span className="relative">Use This Time</span>
    </Button>
  </div>
));

HoraryTimeSubmitButton.displayName = 'HoraryTimeSubmitButton';

export default HoraryTimeSubmitButton;
