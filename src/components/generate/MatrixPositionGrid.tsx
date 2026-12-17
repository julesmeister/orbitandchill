/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface MatrixPosition {
  key: string;
  label: string;
  description: string;
}

interface MatrixPositionGridProps {
  positions: MatrixPosition[];
  values: Record<string, number>;
  onChange: (key: string, value: number) => void;
  title: string;
  columns: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
}

export default function MatrixPositionGrid({ 
  positions, 
  values, 
  onChange, 
  title,
  columns 
}: MatrixPositionGridProps) {
  const getGridCols = () => {
    return `grid-cols-${columns.mobile} md:grid-cols-${columns.tablet} lg:grid-cols-${columns.desktop}`;
  };

  const getBorderClasses = (index: number) => {
    const isLastColumnLg = (index + 1) % columns.desktop === 0;
    const isLastColumnMd = (index + 1) % columns.tablet === 0;
    const isLastColumnSm = (index + 1) % columns.mobile === 0;
    
    let classes = '';
    
    // Desktop borders
    if (!isLastColumnLg) {
      classes += 'lg:border-r border-separator-border ';
    }
    
    // Tablet borders
    if (!isLastColumnMd) {
      classes += 'md:border-r border-separator-border ';
    }
    
    // Mobile borders
    if (!isLastColumnSm) {
      classes += 'border-r border-separator-border ';
    }
    
    return classes.trim();
  };

  return (
    <div className="mb-8">
      <h5 className=" text-lg font-bold text-text-primary mb-4 text-center">
        {title}
      </h5>
      <div className={`grid ${getGridCols()} gap-0 bg-background-primary-default rounded-2xl overflow-hidden border border-separator-border`}>
        {positions.map((position, index) => (
          <div 
            key={position.key} 
            className={`group p-6 hover:bg-background-secondary-hover transition-all duration-300 relative ${getBorderClasses(index)}`}
          >
            <div className="text-center">
              <h6 className=" text-sm font-bold text-text-primary mb-1">
                {position.label}
              </h6>
              <p className="text-xs text-text-secondary mb-3 leading-tight">
                {position.description}
              </p>
              <input
                type="text"
                value={values[position.key] || 1}
                onChange={(e) => onChange(position.key, parseInt(e.target.value) || 1)}
                className="w-20 px-3 py-2 border border-separator-border text-center font-bold bg-background-primary-default focus:outline-none focus:bg-background-secondary-default transition-colors rounded-xl"
                style={{ borderRadius: '0' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}