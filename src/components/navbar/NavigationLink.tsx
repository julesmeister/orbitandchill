"use client";
import React from "react";
import Link from "next/link";
import { cx } from "@/utils/cx";

interface NavigationLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  isLoading: boolean;
  isActive: boolean;
  progressWidth: number;
  onNavigate: (href: string) => void;
  onHoverSound?: () => void;
}

const NavigationLink = React.memo(({
  href,
  children,
  className = "",
  onClick,
  isLoading,
  isActive,
  progressWidth,
  onNavigate,
  onHoverSound
}: NavigationLinkProps) => {
  const handleClick = (e: React.MouseEvent) => {
    // Plain left clicks use the custom navigation. Modified clicks stay native.
    if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      if (onClick) onClick();
      onNavigate(href);
    }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      onMouseEnter={onHoverSound}
      aria-current={isActive ? "page" : undefined}
      className={cx(
        "relative inline-flex items-center overflow-hidden rounded-lg px-3 py-1.5 text-body-medium transition-colors duration-150",
        isActive
          ? "bg-background-secondary-default text-text-primary"
          : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
        isLoading && "pointer-events-none cursor-wait text-text-primary",
        className
      )}
    >
      <span className="relative z-10">{children}</span>
      {isLoading && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 bg-accent-500 transition-all duration-200 ease-out"
          style={{ width: progressWidth + "%" }}
        />
      )}
    </Link>
  );
});

NavigationLink.displayName = "NavigationLink";

export default NavigationLink;
