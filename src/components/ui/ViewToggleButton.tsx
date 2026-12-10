/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

interface ViewToggleButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  onMouseEnter?: () => void;
  isActive: boolean;
  icon?: string;
  className?: string;
}

const layoutOnly = (value: string) =>
  value
    .split(" ")
    .filter((c) => /^(?:(?:sm|md|lg|xl):)?(?:w-|flex-|ms-|me-|mx-|mt-|mb-|col-span-)/.test(c) || c === "hidden" || c === "block")
    .join(" ");

export default function ViewToggleButton({ children, onClick, onMouseEnter, isActive, icon, className = "" }: ViewToggleButtonProps) {
  return (
    <span className="block w-full" onMouseEnter={onMouseEnter}>
      <Button type="button" variant={isActive ? "primary" : "secondary"} className={cx("w-full", layoutOnly(className))} onClick={onClick}>
        {icon && <span className="text-body-regular">{icon}</span>}
        {children}
      </Button>
    </span>
  );
}
