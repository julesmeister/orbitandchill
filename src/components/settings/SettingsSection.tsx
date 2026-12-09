/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface SettingsSectionProps {
  title: string;
  description: string;
  headerColor: string;
  children: React.ReactNode;
  className?: string;
}

export default function SettingsSection({ 
  title, 
  description, 
  headerColor, 
  children,
  className = ''
}: SettingsSectionProps) {
  return (
    <div className={`border border-separator-border bg-background-primary-default ${className}`}>
      <div 
        className="p-6 border-b border-separator-border" 
        style={{ backgroundColor: headerColor }}
      >
        <h2 className=" text-xl font-bold text-text-primary mb-1">
          {title}
        </h2>
        <p className=" text-sm text-text-secondary">
          {description}
        </p>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}