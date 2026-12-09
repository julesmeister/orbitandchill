/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface UsageCardProps {
  title: string;
  description: string;
}

export default function UsageCard({ title, description }: UsageCardProps) {
  return (
    <div className="border-l-4 border-separator-border pl-4">
      <h3 className=" font-semibold text-text-primary">{title}</h3>
      <p className=" text-text-secondary">{description}</p>
    </div>
  );
}