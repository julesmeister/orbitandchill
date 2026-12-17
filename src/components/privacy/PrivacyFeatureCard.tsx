/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface PrivacyFeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  showRightBorder?: boolean;
  showBottomBorder?: boolean;
}

export default function PrivacyFeatureCard({ 
  title, 
  description, 
  icon, 
  showRightBorder = false,
  showBottomBorder = false 
}: PrivacyFeatureCardProps) {
  const borderClasses = [
    showRightBorder ? 'border-r' : '',
    showBottomBorder ? 'border-b' : '',
    'border-separator-border'
  ].filter(Boolean).join(' ');

  return (
    <div className={`flex items-start space-x-3 p-6 bg-background-primary-default ${borderClasses}`}>
      <div className="w-8 h-8 bg-text-primary flex items-center justify-center">
        {icon}
      </div>
      <div>
        <h3 className=" font-semibold text-text-primary">{title}</h3>
        <p className=" text-sm text-text-secondary">{description}</p>
      </div>
    </div>
  );
}