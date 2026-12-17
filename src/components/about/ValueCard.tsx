/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import IconBox from './IconBox';

interface ValueCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  backgroundColor: string;
  borderRight?: boolean;
}

export default function ValueCard({ 
  title, 
  description, 
  icon, 
  backgroundColor, 
  borderRight = false 
}: ValueCardProps) {
  return (
    <div 
      className={`text-center p-8 ${borderRight ? 'border-r border-separator-border' : ''}`} 
      style={{ backgroundColor }}
    >
      <IconBox size="large" className="mx-auto mb-6">
        {icon}
      </IconBox>
      <h3 className=" text-xl font-bold text-text-primary mb-4">{title}</h3>
      <p className=" text-text-secondary">{description}</p>
    </div>
  );
}