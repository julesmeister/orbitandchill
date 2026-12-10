/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';
import { cx } from "@/utils/cx";

interface SettingsSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}

export default function SettingsSection({ 
  title, 
  description, 
  children,
  className = ''
}: SettingsSectionProps) {
  return (
    <section className={cx("overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default", className)}>
      <div className="border-b border-separator-border bg-background-secondary-default p-6">
        <h2 className="text-headline-medium text-text-primary">
          {title}
        </h2>
        <p className="mt-1 text-body-2-regular text-text-secondary">
          {description}
        </p>
      </div>
      <div className="p-6">
        {children}
      </div>
    </section>
  );
}