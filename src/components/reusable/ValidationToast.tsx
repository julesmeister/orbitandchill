/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import { RiCloseLine, RiInformationLine } from "@remixicon/react";
import React, { useEffect, useState } from 'react';



interface ValidationToastProps {
  title: string;
  errors: string[];
  isVisible: boolean;
  onClose: () => void;
  autoHide?: boolean;
  autoHideDelay?: number;
}

export default function ValidationToast({ 
  title,
  errors, 
  isVisible, 
  onClose,
  autoHide = true,
  autoHideDelay = 5000
}: ValidationToastProps) {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      
      // Auto-hide after delay
      if (autoHide) {
        const timer = setTimeout(() => {
          onClose();
        }, autoHideDelay);
        
        return () => clearTimeout(timer);
      }
    } else {
      // Delay unmounting to allow exit animation
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [isVisible, autoHide, autoHideDelay, onClose]);

  if (!shouldRender) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100]">
      <div 
        className={`
          px-6 py-5 bg-background-primary-default border border-separator-border shadow-xl max-w-md w-full
          transform transition-all duration-300 ease-out
          ${isVisible 
            ? 'translate-x-0 opacity-100 scale-100' 
            : 'translate-x-4 opacity-0 scale-95'
          }
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* Info icon */}
            <div className="flex-shrink-0">
              <RiInformationLine className="w-5 h-5 text-text-primary" />
            </div>
            
            {/* Title */}
            <h3 className="text-lg font-bold text-text-primary">
              {title}
            </h3>
          </div>
          
          {/* Close button */}
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiCloseLine}
            aria-label="Close"
            onClick={onClose}
            title="Close"
          />
        </div>

        {/* Error list */}
        <div className="space-y-2">
          {errors.map((error, index) => (
            <div key={index} className="flex items-start gap-2">
              <div className="w-1 h-1 bg-text-primary rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-sm text-text-primary leading-relaxed">
                {error}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}