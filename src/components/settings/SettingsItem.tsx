/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface SettingsItemProps {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}

export default function SettingsItem({ 
  title, 
  description, 
  children,
  className = ''
}: SettingsItemProps) {
  return (
    <div className={`border border-separator-border p-4 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className=" text-sm font-semibold text-text-primary mb-1">
            {title}
          </div>
          <p className=" text-xs text-text-tertiary">
            {description}
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}