/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { PremiumFeatureCardProps } from '@/types/premium';
import { getCategoryIcon, getCategoryColor } from '@/utils/premiumHelpers';

export default function PremiumFeatureCard({ feature, onToggle }: PremiumFeatureCardProps) {
  return (
    <div className="p-6 hover:bg-background-secondary-hover transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4 flex-1">
          <div 
            className="w-10 h-10 flex items-center justify-center border border-separator-border"
            style={{ backgroundColor: getCategoryColor(feature.category) }}
          >
            <span className="text-lg">{getCategoryIcon(feature.category)}</span>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h4 className=" text-lg font-semibold text-text-primary">
                {feature.name}
              </h4>
              <span className="px-2 py-1 text-xs font-medium border border-separator-border bg-background-primary-default text-text-primary capitalize rounded-full">
                {feature.category}
              </span>
              {feature.component && (
                <span className="px-2 py-1 text-xs font-medium border border-separator-border bg-background-secondary-default text-text-primary rounded-full">
                  {feature.component}
                </span>
              )}
            </div>
            <p className=" text-sm text-text-secondary mb-3">
              {feature.description}
            </p>
            {feature.section && (
              <p className=" text-xs text-text-tertiary">
                Section: {feature.section}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Enable/Disable Toggle */}
          <div className="flex items-center gap-2">
            <span className=" text-sm text-text-primary">Enabled</span>
            <Button
              variant={feature.isEnabled ? "primary" : "ghost"}
              size="small"
              className="relative"
              onClick={() => onToggle(feature.id, 'isEnabled')}
            >
              <div
              className={`absolute top-0.5 w-4 h-4 bg-background-primary-default border border-separator-border transition-transform ${
              feature.isEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`}
              />
            </Button>
          </div>
          
          {/* Premium Toggle */}
          <div className="flex items-center gap-2">
            <span className=" text-sm text-text-primary">Premium</span>
            <Button
              variant={feature.isPremium ? "primary" : "ghost"}
              size="small"
              className="relative"
              onClick={() => onToggle(feature.id, 'isPremium')}
            >
              <div
              className={`absolute top-0.5 w-4 h-4 bg-background-primary-default border border-separator-border transition-transform ${
              feature.isPremium ? 'translate-x-5' : 'translate-x-0.5'
              }`}
              />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}