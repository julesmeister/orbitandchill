/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface RightsCardProps {
  title: string;
  description: string;
  backgroundColor: string;
  borderClasses?: string;
}

export default function RightsCard({ 
  title, 
  description, 
  backgroundColor, 
  borderClasses = 'border border-separator-border' 
}: RightsCardProps) {
  return (
    <div className={`p-6 ${borderClasses}`} style={{ backgroundColor }}>
      <h3 className=" font-semibold text-text-primary mb-2">{title}</h3>
      <p className=" text-sm text-text-secondary">{description}</p>
    </div>
  );
}