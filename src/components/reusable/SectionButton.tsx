/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface SectionButtonProps {
  id: string;
  title: string;
  description: string;
  backgroundColor: string;
  hoverColor?: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: 'compact' | 'horizontal';
  className?: string;
  borderClasses?: string;
}

const SectionButton: React.FC<SectionButtonProps> = ({
  id,
  title,
  description,
  backgroundColor,
  hoverColor,
  icon,
  onClick,
  variant = 'compact',
  className = '',
  borderClasses = ''
}) => {
  if (variant === 'horizontal') {
    return (
      <button
        onClick={onClick}
        className={`flex flex-1 items-center gap-3 rounded-2xl border border-border-button-default p-3 shadow-xs transition-all duration-200 hover:opacity-95 hover:shadow-md ${className}`}
        style={{ backgroundColor }}
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-text-primary">
          {icon}
        </div>
        <div className="text-left">
          <h3 className="text-body-semibold text-text-primary">{title}</h3>
          <p className="text-caption-1-regular text-text-secondary">{description}</p>
        </div>
      </button>
    );
  }

  // Compact variant (default)
  return (
    <button
      onClick={onClick}
      className={`group relative p-4 xl:p-3 2xl:p-8 transition-all duration-300 hover:bg-background-secondary-hover ${borderClasses} ${className}`}
      style={{ backgroundColor }}
    >
      <div className="absolute top-0 left-0 w-1 h-0 group-hover:h-full transition-all duration-300 bg-text-primary"></div>
      <div className="relative text-center">
        <div className="w-8 h-8 xl:w-10 xl:h-10 2xl:w-12 2xl:h-12 bg-text-primary flex items-center justify-center mb-2 mx-auto">
          {icon}
        </div>
        <h3 className=" text-sm lg:text-base xl:text-base 2xl:text-lg font-bold text-text-primary mb-1">
          {title}
        </h3>
        <p className="text-caption-1-regular text-text-secondary lg:text-sm xl:text-sm 2xl:text-base leading-relaxed">
          {description}
        </p>
      </div>
    </button>
  );
};

export default SectionButton;