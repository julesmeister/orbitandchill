/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiArrowDownSLine, RiArrowUpSLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import React, { useState, useEffect } from 'react';

interface StickyScrollButtonsProps {
  className?: string;
}

export default function StickyScrollButtons({ className = "" }: StickyScrollButtonsProps) {
  const [showButtons, setShowButtons] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const [isAtBottom, setIsAtBottom] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      
      // Show buttons when not at the very top
      setShowButtons(scrollTop > 100);
      
      // Track position for button states
      setIsAtTop(scrollTop < 50);
      setIsAtBottom(scrollTop + clientHeight >= scrollHeight - 50);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial state
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth'
    });
  };

  if (!showButtons) return null;

  return (
    <div className={`fixed right-6 top-1/2 transform -translate-y-1/2 z-50 flex flex-col gap-2 ${className}`}>
      {/* Scroll to Top */}
      <Button
        variant="ghost"
        iconOnly
        leadingIcon={RiArrowUpSLine}
        aria-label="Scroll to top"
        onClick={scrollToTop}
        disabled={isAtTop}
        title="Scroll to top"
      />

      {/* Scroll to Bottom */}
      <Button
        variant="ghost"
        iconOnly
        leadingIcon={RiArrowDownSLine}
        aria-label="Scroll to bottom"
        onClick={scrollToBottom}
        disabled={isAtBottom}
        title="Scroll to bottom"
      />

      {/* Current Position Indicator */}
      <div className="w-12 h-1 bg-background-primary-default border border-separator-border mt-2">
        <div 
          className="h-full bg-text-primary transition-all duration-300"
          style={{ 
            width: `${Math.min(100, Math.max(0, (window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight)) * 100))}%` 
          }}
        />
      </div>
    </div>
  );
}