/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { SeedingTabHeaderProps } from '@/types/seeding';

export default function SeedingTabHeader({ activeTab }: SeedingTabHeaderProps) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold text-text-primary mb-2">
        AI-Powered Discussion Seeding
      </h1>
      <p className="text-text-secondary">
        Paste Reddit content and let AI rephrase, reformat, and reorganize it into unique astrology forum discussions with user personas.
      </p>
    </div>
  );
}