/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { cx } from "@/utils/cx";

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
    <div className={cx("rounded-xl border border-border-button-default bg-background-primary-default p-4", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="text-body-medium text-text-primary">
            {title}
          </div>
          <p className="mt-1 text-body-2-regular text-text-secondary">
            {description}
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}