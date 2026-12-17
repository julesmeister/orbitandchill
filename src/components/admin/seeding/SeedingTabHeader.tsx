/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { SeedingTabHeaderProps } from '@/types/seeding';

export default function SeedingTabHeader({ activeTab }: SeedingTabHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-1">
      <h1 className="text-title-2-medium text-text-primary">
        AI-Powered Discussion Seeding
      </h1>
      <p className="text-body-regular text-text-secondary">
        Paste Reddit content and let AI rephrase, reformat, and reorganize it into unique astrology forum discussions with user personas.
      </p>
    </header>
  );
}
