"use client";
import React from "react";
import { RiCheckLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { TimingPriority } from "../../hooks/optimalTiming/types";

interface PriorityButtonProps {
  priority: TimingPriority;
  isSelected: boolean;
  onToggle: (id: string) => void;
  className?: string;
}

export default function PriorityButton({ priority, isSelected, onToggle, className = "" }: PriorityButtonProps) {
  return (
    <Button
      type="button"
      variant={isSelected ? "primary" : "secondary"}
      className={"h-auto w-full justify-start whitespace-normal py-3 text-start " + className}
      trailingIcon={isSelected ? RiCheckLine : undefined}
      onClick={() => onToggle(priority.id)}
    >
      <span className="flex items-center gap-3 text-start">
        <span className="text-title-3-regular">{priority.icon}</span>
        <span className="flex flex-col items-start">
          <span className="text-body-semibold">{priority.label}</span>
          <span className="text-caption-1-regular opacity-75">{priority.description}</span>
        </span>
      </span>
    </Button>
  );
}
