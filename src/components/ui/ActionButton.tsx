/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface ActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  onMouseEnter?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  type?: 'button' | 'submit';
  icon?: string;
  isLoading?: boolean;
  className?: string;
}

export default function ActionButton({
  children,
  onClick,
  onMouseEnter,
  disabled = false,
  variant = 'primary',
  type = 'button',
  icon,
  isLoading = false,
  className = ""
}: ActionButtonProps) {
  const baseClasses = "w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold border transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variantClasses = {
    primary: "bg-black text-text-white border-separator-border hover:shadow-lg",
    secondary: "bg-transparent text-text-primary border-border-button-default hover:bg-black hover:text-text-white hover:border-border-button-hover",
    outline: "bg-background-primary-default text-text-primary border-separator-border hover:bg-background-secondary-hover"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      {icon && <span className="text-base">{icon}</span>}
      {isLoading ? (
        <>
          <div className="flex items-center space-x-1 mr-2">
            <div className="w-1 h-1 bg-current animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1 h-1 bg-current animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1 h-1 bg-current animate-bounce"></div>
          </div>
          Loading...
        </>
      ) : (
        children
      )}
    </button>
  );
}