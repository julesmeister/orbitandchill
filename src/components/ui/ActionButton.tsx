/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

interface ActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  onMouseEnter?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline";
  type?: "button" | "submit";
  icon?: string;
  isLoading?: boolean;
  className?: string;
}

const SpinIcon = ({ className }: { className?: string }) => (
  <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />
);

/** Old callers pass full styling classes. Only layout classes are kept now. */
const layoutOnly = (value: string) =>
  value
    .split(" ")
    .filter((c) => /^(?:(?:sm|md|lg|xl):)?(?:w-|flex-|ms-|me-|mx-|mt-|mb-|col-span-)/.test(c) || c === "hidden" || c === "block")
    .join(" ");

export default function ActionButton({
  children,
  onClick,
  onMouseEnter,
  disabled = false,
  variant = "primary",
  type = "button",
  icon,
  isLoading = false,
  className = "",
}: ActionButtonProps) {
  return (
    <span className="block w-full" onMouseEnter={onMouseEnter}>
      <Button
        type={type}
        variant={variant === "primary" ? "primary" : "secondary"}
        className={cx("w-full", layoutOnly(className))}
        disabled={disabled || isLoading}
        leadingIcon={isLoading ? SpinIcon : undefined}
        onClick={onClick}
      >
        {isLoading ? ("Loading...") : (
          <>
            {icon && <span className="text-body-regular">{icon}</span>}
            {children}
          </>
        )}
      </Button>
    </span>
  );
}
